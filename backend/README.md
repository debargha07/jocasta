# Jocasta Backend (Phase 2 FastAPI Service)

FastAPI inference service wrapping the fine-tuned DeBERTa-v3 classifier in `backend/model/`.

## Local Setup & Run

```powershell
cd e:\jocasta\backend
.\.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

## Deploy to Hugging Face Spaces (Docker, Free CPU Basic · 16 GB RAM)

1. Sign in with a Hugging Face **Write** token (create one at https://huggingface.co/settings/tokens):
   ```powershell
   cd e:\jocasta\backend
   .\.venv\Scripts\hf.exe auth login
   ```
2. Run the deployment script (uploads `Dockerfile`, `app/`, and `model/` to a Docker Space on port `7860`):
   ```powershell
   .\.venv\Scripts\python.exe deploy_hf_space.py
   ```
3. Set `VITE_USE_MOCK=false` and `VITE_API_URL=https://<your-hf-username>-jocasta-api.hf.space` in Vercel Environment Variables.

## Environment Variables

- `JOCASTA_MODEL_DIR`: Optional override for the model directory (defaults to `backend/model`).
- `HF_MODEL_REPO`: Optional Hugging Face Hub model repo ID to auto-download weights if `model/` is not bundled locally.
- `CORS_ORIGINS`: Comma-separated allowed origins (defaults to `http://localhost:5173,http://127.0.0.1:5173`).
- `CORS_ORIGIN_REGEX`: Regex for allowed origins (defaults to `https://.*\.vercel\.app`).

## Endpoints

- `GET /api/health` — Returns model load status, version, and threshold from `threshold.json`.
- `POST /api/analyze` — Accepts `multipart/form-data` with `text` or `file` (`.pdf`, `.docx`, `.txt`, max 10 MB), splits text into 200-word chunks (stride 100), scores raw logit margins (`logit_ai - logit_human`) against `margin_threshold` (`~7.66` from `threshold.json`), and returns the `AnalysisResult` JSON contract.
