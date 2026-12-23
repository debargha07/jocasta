import json
import os
import statistics
import uuid
from pathlib import Path
from typing import Any

import torch
from huggingface_hub import snapshot_download
from transformers import AutoModelForSequenceClassification, AutoTokenizer

from .extractor import ApiException

MIN_WORDS = 100
CHUNK_WORDS = 200
STRIDE_WORDS = 100
DEFAULT_MODEL_DIR = Path(__file__).resolve().parent.parent / "model"


def chunk_words(text: str, chunk_size: int = CHUNK_WORDS, stride: int = STRIDE_WORDS) -> list[str]:
    """Split text into overlapping word windows covering the full passage."""
    words = text.split()
    if not words:
        return []
    if len(words) <= chunk_size:
        return [" ".join(words)]

    chunks: list[str] = []
    idx = 0
    while idx < len(words):
        window = words[idx : idx + chunk_size]
        chunks.append(" ".join(window))
        if idx + chunk_size >= len(words):
            break
        idx += stride
    return chunks


def _resolve_label_indices(id2label: dict[str, str] | dict[int, str] | None) -> tuple[int, int]:
    if not id2label:
        return 1, 0
    normalized = {int(k): str(v).lower() for k, v in id2label.items()}
    ai_idx = next((idx for idx, name in normalized.items() if "ai" in name or "fake" in name), 1)
    human_idx = next((idx for idx, name in normalized.items() if "human" in name or "real" in name), 0)
    if ai_idx == human_idx:
        return 1, 0
    return ai_idx, human_idx


class TextDetector:
    """DeBERTa-v3 chunk-level margin scorer backed by threshold.json."""

    def __init__(self, model_dir: Path | None = None) -> None:
        self.model_dir = Path(os.getenv("JOCASTA_MODEL_DIR", str(model_dir or DEFAULT_MODEL_DIR)))
        self.device = torch.device("cuda" if torch.cuda.is_available() else "cpu")

        threshold_path = self.model_dir / "threshold.json"
        if not threshold_path.exists():
            hf_repo = os.getenv("HF_MODEL_REPO", "").strip()
            if hf_repo:
                self.model_dir.mkdir(parents=True, exist_ok=True)
                snapshot_download(repo_id=hf_repo, local_dir=str(self.model_dir))
            if not threshold_path.exists():
                raise RuntimeError(f"Missing threshold.json in {self.model_dir}")

        threshold_cfg = json.loads(threshold_path.read_text(encoding="utf-8"))
        self.threshold = float(threshold_cfg["margin_threshold"])
        self.max_len = int(threshold_cfg.get("max_len", 256))
        base_name = threshold_cfg.get("model", "deberta-v3")
        self.model_version = f"{base_name} (v3)"

        self.tokenizer = AutoTokenizer.from_pretrained(str(self.model_dir))
        self.model = AutoModelForSequenceClassification.from_pretrained(str(self.model_dir))
        self.model.to(self.device)
        self.model.eval()

        self.ai_idx, self.human_idx = _resolve_label_indices(getattr(self.model.config, "id2label", None))

    def analyze_text(self, text: str) -> dict[str, Any]:
        words_list = text.split()
        word_count = len(words_list)
        if word_count < MIN_WORDS:
            raise ApiException(
                "too_short",
                f"Only {word_count} words were found. At least {MIN_WORDS} words are required for a reliable estimate.",
                status_code=400,
            )

        segments = chunk_words(text)
        margins = self._score_segments(segments)

        chunks = []
        flagged_count = 0
        for idx, (seg, raw_margin) in enumerate(zip(segments, margins)):
            flagged = raw_margin > self.threshold
            if flagged:
                flagged_count += 1
            preview = seg[:107].rstrip() + "..." if len(seg) > 110 else seg
            chunks.append(
                {
                    "index": idx,
                    "margin": round(raw_margin, 2),
                    "flagged": flagged,
                    "preview": preview,
                    "text": seg,
                }
            )

        median_raw = float(statistics.median(margins))
        max_raw = float(max(margins))
        share_flagged = flagged_count / len(chunks)

        if median_raw > self.threshold and share_flagged >= 0.5:
            verdict = "likely_ai"
        elif median_raw < self.threshold - 2.0 and share_flagged < 0.25:
            verdict = "no_strong_signal"
        else:
            verdict = "uncertain"

        return {
            "verdict": verdict,
            "words": word_count,
            "chunks": chunks,
            "median_margin": round(median_raw, 2),
            "max_margin": round(max_raw, 2),
            "share_flagged": round(share_flagged, 2),
            "threshold": round(self.threshold, 2),
            "model_version": self.model_version,
            "request_id": f"req_{uuid.uuid4().hex[:8]}",
        }

    def _score_segments(self, segments: list[str], batch_size: int = 8) -> list[float]:
        margins: list[float] = []
        with torch.inference_mode():
            for start in range(0, len(segments), batch_size):
                batch = segments[start : start + batch_size]
                encoded = self.tokenizer(
                    batch,
                    padding=True,
                    truncation=True,
                    max_length=self.max_len,
                    return_tensors="pt",
                )
                encoded = {k: v.to(self.device) for k, v in encoded.items()}
                logits = self.model(**encoded).logits
                batch_margins = (logits[:, self.ai_idx] - logits[:, self.human_idx]).detach().cpu().tolist()
                margins.extend(float(m) for m in batch_margins)
        return margins

