from fastapi import APIRouter, Depends, HTTPException, Request

from app.db import Database
from app.models import (
    AddCardRequest,
    BoardResponse,
    Card,
    Column,
    MoveCardRequest,
    RenameColumnRequest,
    User,
)

router = APIRouter(prefix="/api/board")


def _get_db(request: Request) -> Database:
    return request.app.state.db


def _require_user(request: Request, db: Database = Depends(_get_db)) -> User:
    user_id = request.headers.get("X-User-Id")
    if not user_id:
        raise HTTPException(status_code=401, detail="Missing X-User-Id header")
    user = db.get_user(user_id)
    if not user:
        raise HTTPException(status_code=401, detail="Unknown user")
    return user


@router.get("", response_model=BoardResponse)
def get_board(user: User = Depends(_require_user), db: Database = Depends(_get_db)) -> BoardResponse:
    board = db.get_board(user.board_id)
    if not board:
        raise HTTPException(status_code=404, detail="Board not found")
    return BoardResponse(
        id=board.id,
        column_order=board.column_order,
        columns=db.get_columns_for_board(board.id),
        cards=db.get_cards_for_board(board.id),
    )


@router.patch("/columns/{column_id}", response_model=Column)
def rename_column(
    column_id: str,
    body: RenameColumnRequest,
    user: User = Depends(_require_user),
    db: Database = Depends(_get_db),
) -> Column:
    col = db.rename_column(column_id, body.title.strip())
    if not col:
        raise HTTPException(status_code=404, detail="Column not found")
    return col


@router.post("/columns/{column_id}/cards", response_model=Card, status_code=201)
def add_card(
    column_id: str,
    body: AddCardRequest,
    user: User = Depends(_require_user),
    db: Database = Depends(_get_db),
) -> Card:
    card = db.add_card(column_id, body.title.strip(), body.detail.strip())
    if not card:
        raise HTTPException(status_code=404, detail="Column not found")
    return card


@router.delete("/cards/{card_id}", status_code=204)
def delete_card(
    card_id: str,
    user: User = Depends(_require_user),
    db: Database = Depends(_get_db),
) -> None:
    if not db.delete_card(card_id):
        raise HTTPException(status_code=404, detail="Card not found")


@router.patch("/cards/{card_id}/move", response_model=Card)
def move_card(
    card_id: str,
    body: MoveCardRequest,
    user: User = Depends(_require_user),
    db: Database = Depends(_get_db),
) -> Card:
    card = db.move_card(card_id, body.target_column_id, body.before_card_id)
    if not card:
        raise HTTPException(status_code=404, detail="Card or target column not found")
    return card
