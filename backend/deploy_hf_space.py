from pathlib import Path
import sys
from huggingface_hub import HfApi
from huggingface_hub.errors import LocalTokenNotFoundError

SPACE_NAME = "jocasta-api"
BACKEND_DIR = Path(__file__).resolve().parent

SPACE_README = """---
title: Jocasta API
emoji: "⚖️"
colorFrom: indigo
colorTo: blue
sdk: docker
app_port: 7860
short_description: FastAPI DeBERTa-v3 text detection backend for Jocasta
---

# Jocasta API

FastAPI inference service for Jocasta (`POST /api/analyze` and `GET /api/health`).
"""


def main() -> int:
    api = HfApi()
    try:
        user = api.whoami()
    except LocalTokenNotFoundError:
        print("Not logged in to Hugging Face.")
        print(r"Run: e:\jocasta\backend\.venv\Scripts\hf.exe auth login")
        return 1

    username = user["name"]
    repo_id = f"{username}/{SPACE_NAME}"
    print(f"Authenticated as {username}. Creating/updating Space {repo_id}...")

    api.create_repo(
        repo_id=repo_id,
        repo_type="space",
        space_sdk="docker",
        space_hardware="cpu-basic",
        exist_ok=True,
    )

    api.upload_folder(
        repo_id=repo_id,
        repo_type="space",
        folder_path=str(BACKEND_DIR),
        allow_patterns=[
            "Dockerfile",
            ".dockerignore",
            "requirements.txt",
            "app/**",
            "model/**",
        ],
        ignore_patterns=[
            "**/__pycache__/**",
            "**/*.pyc",
            ".venv/**",
            "*.zip",
            ".env",
        ],
        commit_message="Deploy Jocasta FastAPI v3 backend",
    )

    api.upload_file(
        repo_id=repo_id,
        repo_type="space",
        path_or_fileobj=SPACE_README.encode("utf-8"),
        path_in_repo="README.md",
        commit_message="Configure Hugging Face Docker Space metadata",
    )

    direct_url = f"https://{username.lower()}-{SPACE_NAME.lower()}.hf.space"
    print(f"Space page: https://huggingface.co/spaces/{repo_id}")
    print(f"Direct API URL (set as VITE_API_URL on Vercel): {direct_url}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
