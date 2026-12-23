# Jocasta Backend (Phase 2 FastAPI Service)

FastAPI inference service wrapping the fine-tuned DeBERTa-v3 classifier in `backend/model/`.

## Setup & Run

```powershell
cd e:\jocasta\backend
.\.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

## Environment Variables

- `JOCASTA_MODEL_DIR`: Optional override for the model directory (defaults to `backend/model`).
- `CORS_ORIGINS`: Comma-separated allowed origins (defaults to `http://localhost:5173,http://127.0.0.1:5173`).

## Endpoints

- `GET /api/health` — Returns model load status, version, and threshold from `threshold.json`.
- `POST /api/analyze` — Accepts `multipart/form-data` with `text` or `file` (`.pdf`, `.docx`, `.txt`, max 10 MB), splits text into 200-word chunks (stride 100), scores raw logit margins (`logit_ai - logit_human`) against `margin_threshold` (`~7.66` from `threshold.json`), and returns the `AnalysisResult` JSON contract.
