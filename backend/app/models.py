from pydantic import BaseModel


class User(BaseModel):
    id: str
    username: str
    password_hash: str
    board_id: str


class Board(BaseModel):
    id: str
    owner_id: str
    column_order: list[str]


class Column(BaseModel):
    id: str
    board_id: str
    title: str
    card_order: list[str]


class Card(BaseModel):
    id: str
    column_id: str
    title: str
    detail: str


class DbData(BaseModel):
    users: dict[str, User] = {}
    boards: dict[str, Board] = {}
    columns: dict[str, Column] = {}
    cards: dict[str, Card] = {}


# --- API shapes ---

class BoardResponse(BaseModel):
    id: str
    column_order: list[str]
    columns: dict[str, Column]
    cards: dict[str, Card]


class RenameColumnRequest(BaseModel):
    title: str


class AddCardRequest(BaseModel):
    title: str
    detail: str = ""


class MoveCardRequest(BaseModel):
    target_column_id: str
    before_card_id: str | None = None  # None = append to end
