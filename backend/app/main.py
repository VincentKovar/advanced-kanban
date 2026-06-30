from pathlib import Path

from fastapi import FastAPI
from fastapi.responses import HTMLResponse
from fastapi.staticfiles import StaticFiles

from app.db import Database
from app.routes.auth import router as auth_router
from app.routes.board import router as board_router

FRONTEND_BUILD_DIR = Path(__file__).resolve().parents[1] / "static" / "frontend"
DEFAULT_DB_PATH = Path(__file__).resolve().parents[1] / "db.json"


def create_app(
    frontend_build_dir: Path | None = None,
    db_path: Path | None = None,
) -> FastAPI:
    app = FastAPI(title="Project Management MVP")
    app.state.db = Database(db_path or DEFAULT_DB_PATH)
    static_dir = frontend_build_dir or FRONTEND_BUILD_DIR

    app.include_router(auth_router)
    app.include_router(board_router)

    @app.get("/health")
    async def health() -> dict[str, str]:
        return {"status": "ok"}

    @app.get("/api/hello")
    async def hello() -> dict[str, str]:
        return {"message": "Hello from FastAPI"}

    if static_dir.exists():
        app.mount("/", StaticFiles(directory=static_dir, html=True), name="frontend")
    else:

        @app.get("/", response_class=HTMLResponse)
        async def index() -> HTMLResponse:
            return HTMLResponse(
                content=(
                    "<!doctype html><html><body>"
                    "<h1>Frontend build not available</h1>"
                    "<p>Run the frontend build before serving the app.</p>"
                    "</body></html>"
                ),
                status_code=503,
            )

    return app


app = create_app()
