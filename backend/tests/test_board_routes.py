from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from app.main import create_app


@pytest.fixture
def client(tmp_path: Path) -> TestClient:
    return TestClient(create_app(db_path=tmp_path / "db.json"))


def _user_header(client: TestClient) -> dict[str, str]:
    db = client.app.state.db
    user = db.authenticate("user", "password")
    assert user is not None
    return {"X-User-Id": user.id}


# --- auth ---

def test_get_board_without_header_returns_401(client: TestClient) -> None:
    response = client.get("/api/board")
    assert response.status_code == 401


def test_get_board_unknown_user_returns_401(client: TestClient) -> None:
    response = client.get("/api/board", headers={"X-User-Id": "bad-id"})
    assert response.status_code == 401


# --- board read ---

def test_get_board_returns_five_columns(client: TestClient) -> None:
    response = client.get("/api/board", headers=_user_header(client))
    assert response.status_code == 200
    data = response.json()
    assert len(data["column_order"]) == 5
    assert len(data["columns"]) == 5
    assert len(data["cards"]) == 8


# --- rename column ---

def test_rename_column(client: TestClient) -> None:
    headers = _user_header(client)
    response = client.patch("/api/board/columns/col-1", json={"title": "Sprint"}, headers=headers)
    assert response.status_code == 200
    assert response.json()["title"] == "Sprint"


def test_rename_column_missing_returns_404(client: TestClient) -> None:
    response = client.patch(
        "/api/board/columns/bad-col", json={"title": "X"}, headers=_user_header(client)
    )
    assert response.status_code == 404


# --- add card ---

def test_add_card(client: TestClient) -> None:
    headers = _user_header(client)
    response = client.post(
        "/api/board/columns/col-1/cards",
        json={"title": "New card", "detail": "Details here"},
        headers=headers,
    )
    assert response.status_code == 201
    card = response.json()
    assert card["title"] == "New card"
    assert card["column_id"] == "col-1"


def test_add_card_missing_column_returns_404(client: TestClient) -> None:
    response = client.post(
        "/api/board/columns/bad-col/cards",
        json={"title": "X"},
        headers=_user_header(client),
    )
    assert response.status_code == 404


# --- delete card ---

def test_delete_card(client: TestClient) -> None:
    headers = _user_header(client)
    response = client.delete("/api/board/cards/card-1", headers=headers)
    assert response.status_code == 204
    board = client.get("/api/board", headers=headers).json()
    assert "card-1" not in board["cards"]


def test_delete_card_missing_returns_404(client: TestClient) -> None:
    response = client.delete("/api/board/cards/bad-id", headers=_user_header(client))
    assert response.status_code == 404


# --- move card ---

def test_move_card_to_another_column(client: TestClient) -> None:
    headers = _user_header(client)
    response = client.patch(
        "/api/board/cards/card-1/move",
        json={"target_column_id": "col-2"},
        headers=headers,
    )
    assert response.status_code == 200
    assert response.json()["column_id"] == "col-2"


def test_move_card_missing_returns_404(client: TestClient) -> None:
    response = client.patch(
        "/api/board/cards/bad-id/move",
        json={"target_column_id": "col-1"},
        headers=_user_header(client),
    )
    assert response.status_code == 404
