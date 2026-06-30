from pathlib import Path

from fastapi.testclient import TestClient

from app.main import create_app


def test_health_endpoint_returns_ok() -> None:
    client = TestClient(create_app())

    response = client.get("/health")

    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_api_hello_returns_message() -> None:
    client = TestClient(create_app())

    response = client.get("/api/hello")

    assert response.status_code == 200
    assert response.json() == {"message": "Hello from FastAPI"}


def test_root_serves_exported_frontend(tmp_path: Path) -> None:
    frontend_dir = tmp_path / "frontend"
    frontend_dir.mkdir()
    (frontend_dir / "index.html").write_text("<html><body>demo</body></html>")

    client = TestClient(create_app(frontend_dir))
    response = client.get("/")

    assert response.status_code == 200
    assert "demo" in response.text


def test_root_serves_kanban_build(tmp_path: Path) -> None:
    """Smoke-test that the real Next.js static export contains the Kanban app."""
    repo_root = Path(__file__).resolve().parents[2]
    out_dir = repo_root / "frontend" / "out"
    if not out_dir.exists():
        import pytest
        pytest.skip("frontend/out not built — run `npm run build` in frontend/")

    client = TestClient(create_app(out_dir))
    response = client.get("/")

    assert response.status_code == 200
    assert "Kanban" in response.text
