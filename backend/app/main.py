import os
from contextlib import asynccontextmanager

from fastapi import FastAPI, File, Form, UploadFile
from fastapi.concurrency import run_in_threadpool
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from .detector import TextDetector
from .extractor import ApiException, extract_text_from_upload

detector_instance: TextDetector | None = None


@asynccontextmanager
async def lifespan(_app: FastAPI):
    global detector_instance
    detector_instance = TextDetector()
    yield
    detector_instance = None


app = FastAPI(title="Jocasta API", version="0.2.0", lifespan=lifespan)

raw_origins = os.getenv(
    "CORS_ORIGINS",
    "http://localhost:5173,http://127.0.0.1:5173,https://jocasta-hazel.vercel.app",
)
allowed_origins = [origin.strip() for origin in raw_origins.split(",") if origin.strip()]
origin_regex = os.getenv("CORS_ORIGIN_REGEX", r"https://.*\.vercel\.app")

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_origin_regex=origin_regex or None,
    allow_credentials=False,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["*"],
)


@app.exception_handler(ApiException)
async def handle_api_exception(_request, exc: ApiException):
    return JSONResponse(
        status_code=exc.status_code,
        content={"code": exc.code, "message": exc.message},
    )


@app.get("/api/health")
async def health():
    return {
        "status": "ok",
        "model_loaded": detector_instance is not None,
        "model_version": detector_instance.model_version if detector_instance else None,
        "threshold": detector_instance.threshold if detector_instance else None,
    }


@app.post("/api/analyze")
async def analyze_endpoint(
    text: str | None = Form(default=None),
    file: UploadFile | None = File(default=None),
):
    if detector_instance is None:
        raise ApiException("server_error", "Model is still initializing. Please try again shortly.", 503)

    if file is not None:
        raw_bytes = await file.read()
        extracted = await run_in_threadpool(extract_text_from_upload, file.filename or "", raw_bytes)
    elif text is not None and text.strip():
        extracted = text.strip()
    else:
        raise ApiException(
            "too_short",
            "Please provide at least 100 words of English text or upload a supported document.",
            status_code=400,
        )

    try:
        result = await run_in_threadpool(detector_instance.analyze_text, extracted)
    except ApiException:
        raise
    except Exception as exc:
        raise ApiException(
            "server_error",
            "The analysis service encountered an unexpected error while scoring chunks.",
            status_code=500,
        ) from exc

    return result

