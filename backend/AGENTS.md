# Backend Overview

## Current State

The `backend/` directory is a FastAPI app serving the exported frontend build at `/` and a JSON API for the Kanban board under `/api`. It persists state to a single JSON file (`db.json`, gitignored, auto-created with seed data on first run).

## Main Entry Points

- `app/main.py` creates the FastAPI app, wires up `app.state.db`, and registers routers.
- `app/db.py` — `Database` class: loads/saves `db.json` atomically, seeds demo data on first run, implements all board mutations (rename, add, delete, move).
- `app/models.py` — Pydantic models for all entities (`User`, `Board`, `Column`, `Card`) and API request/response shapes.
- `app/routes/auth.py` — login route.
- `app/routes/board.py` — board read/mutation routes, gated by the `X-User-Id` header.
- `pyproject.toml` declares Python dependencies (`uv`-managed) and test config (`pytest`, 80% coverage gate).

## Routes

- `GET /health` — health check.
- `GET /api/hello` — scaffold smoke test (legacy, harmless to keep).
- `POST /api/auth/login` — `{username, password}` → `{user_id}` or 401. Hardcoded seed user: `user` / `password`.
- `GET /api/board` — returns the signed-in user's board (columns + cards). Requires `X-User-Id` header.
- `PATCH /api/board/columns/{id}` — rename a column.
- `POST /api/board/columns/{id}/cards` — add a card.
- `DELETE /api/board/cards/{id}` — delete a card.
- `PATCH /api/board/cards/{id}/move` — move a card to `target_column_id`, optionally `before_card_id`.
- `GET /` — serves the exported frontend build (`static/frontend/`, gitignored) when present.

All `/api/board/*` routes require `X-User-Id`; unknown/missing user → 401.

## Data Model

See `docs/DATABASE.md` for the full schema. Summary: keyed maps (`users`, `boards`, `columns`, `cards`) with explicit `column_order` / `card_order` arrays for sequencing. Passwords are bcrypt-hashed.

## Runtime Notes

- The backend is intended to run in Docker through `compose.yml`. The Docker image builds the frontend export and copies it into `backend/static/frontend` (gitignored — rebuilt by Docker, not committed).
- `db.json` is created automatically on first run; never commit it (gitignored).
- The backend uses `uv` to install and run Python dependencies (`uv sync`, `uv run pytest`, `uv run uvicorn app.main:app`).
- Test coverage is currently ~99% across 36 backend tests (`tests/test_db.py`, `tests/test_board_routes.py`, `tests/test_auth_routes.py`, `tests/test_main.py`).

## Next Up

Part 8 (AI Connectivity) will add an OpenRouter client using `OPENROUTER_API_KEY` from the environment — keep that key out of git; load it via `.env` (already gitignored) or the shell environment, never hardcode it.
