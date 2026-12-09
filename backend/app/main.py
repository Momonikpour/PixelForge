from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routes.image_routes import router as image_router

app = FastAPI(title="PixelForge API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_origin_regex=r"https://.*\.vercel\.app",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["X-PixelForge-Metadata"],
)

app.include_router(image_router)


@app.get("/api/health")
def health():
    return {"status": "ok", "engine": "classical-cv"}
