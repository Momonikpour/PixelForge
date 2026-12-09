# PixelForge — Made By MOHAMMAD NIKPOUR
Classical image upscaling & enhancement (OpenCV + NumPy, no AI). Phases 1-5 done: backend only.

## Backend (Windows PowerShell)
    cd backend
    python -m venv .venv
    .venv\Scripts\activate
    pip install -r requirements.txt
    python -m pytest -q
    uvicorn app.main:app --reload --port 8000
API docs: http://localhost:8000/docs
