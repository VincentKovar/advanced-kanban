import json
import uuid
from pathlib import Path

import bcrypt

from app.models import Board, Card, Column, DbData, User

_SEED_USERNAME = "user"
_SEED_PASSWORD = "password"


def _new_id() -> str:
    return str(uuid.uuid4())


def _hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode()


def _check_password(password: str, hashed: str) -> bool:
    return bcrypt.checkpw(password.encode(), hashed.encode())


def _seed() -> DbData:
    user_id = "u-1"
    board_id = "b-1"
    col_ids = ["col-1", "col-2", "col-3", "col-4", "col-5"]
    col_titles = ["Backlog", "Discovery", "In Progress", "Review", "Done"]

    cards = {
        "card-1": Card(id="card-1", column_id="col-1", title="Align roadmap themes",
                       detail="Draft quarterly themes with impact statements and metrics."),
        "card-2": Card(id="card-2", column_id="col-1", title="Gather customer signals",
                       detail="Review support tags, sales notes, and churn feedback."),
        "card-3": Card(id="card-3", column_id="col-2", title="Prototype analytics view",
                       detail="Sketch initial dashboard layout and key drill-downs."),
        "card-4": Card(id="card-4", column_id="col-3", title="Refine status language",
                       detail="Standardize column labels and tone across the board."),
        "card-5": Card(id="card-5", column_id="col-3", title="Design card layout",
                       detail="Add hierarchy and spacing for scanning dense lists."),
        "card-6": Card(id="card-6", column_id="col-4", title="QA micro-interactions",
                       detail="Verify hover, focus, and loading states."),
        "card-7": Card(id="card-7", column_id="col-5", title="Ship marketing page",
                       detail="Final copy approved and asset pack delivered."),
        "card-8": Card(id="card-8", column_id="col-5", title="Close onboarding sprint",
                       detail="Document release notes and share internally."),
    }

    card_orders: dict[str, list[str]] = {
        "col-1": ["card-1", "card-2"],
        "col-2": ["card-3"],
        "col-3": ["card-4", "card-5"],
        "col-4": ["card-6"],
        "col-5": ["card-7", "card-8"],
    }

    columns = {
        col_id: Column(id=col_id, board_id=board_id, title=title, card_order=card_orders[col_id])
        for col_id, title in zip(col_ids, col_titles)
    }

    return DbData(
        users={
            user_id: User(
                id=user_id,
                username=_SEED_USERNAME,
                password_hash=_hash_password(_SEED_PASSWORD),
                board_id=board_id,
            )
        },
        boards={
            board_id: Board(id=board_id, owner_id=user_id, column_order=col_ids)
        },
        columns=columns,
        cards=cards,
    )


class Database:
    def __init__(self, path: Path) -> None:
        self._path = path
        if path.exists():
            self._data = DbData.model_validate_json(path.read_text())
        else:
            self._data = _seed()
            self._save()

    # --- persistence ---

    def _save(self) -> None:
        self._path.parent.mkdir(parents=True, exist_ok=True)
        tmp = self._path.with_suffix(".tmp")
        tmp.write_text(self._data.model_dump_json(indent=2))
        tmp.rename(self._path)

    # --- auth ---

    def authenticate(self, username: str, password: str) -> User | None:
        user = next((u for u in self._data.users.values() if u.username == username), None)
        if user and _check_password(password, user.password_hash):
            return user
        return None

    def get_user(self, user_id: str) -> User | None:
        return self._data.users.get(user_id)

    # --- board reads ---

    def get_board(self, board_id: str) -> Board | None:
        return self._data.boards.get(board_id)

    def get_columns_for_board(self, board_id: str) -> dict[str, Column]:
        return {k: v for k, v in self._data.columns.items() if v.board_id == board_id}

    def get_cards_for_board(self, board_id: str) -> dict[str, Card]:
        col_ids = {c.id for c in self._data.columns.values() if c.board_id == board_id}
        return {k: v for k, v in self._data.cards.items() if v.column_id in col_ids}

    # --- mutations ---

    def rename_column(self, column_id: str, title: str) -> Column | None:
        col = self._data.columns.get(column_id)
        if not col:
            return None
        self._data.columns[column_id] = col.model_copy(update={"title": title})
        self._save()
        return self._data.columns[column_id]

    def add_card(self, column_id: str, title: str, detail: str) -> Card | None:
        col = self._data.columns.get(column_id)
        if not col:
            return None
        card_id = _new_id()
        card = Card(id=card_id, column_id=column_id, title=title, detail=detail)
        self._data.cards[card_id] = card
        self._data.columns[column_id] = col.model_copy(
            update={"card_order": col.card_order + [card_id]}
        )
        self._save()
        return card

    def delete_card(self, card_id: str) -> bool:
        card = self._data.cards.get(card_id)
        if not card:
            return False
        col = self._data.columns.get(card.column_id)
        if col:
            self._data.columns[card.column_id] = col.model_copy(
                update={"card_order": [c for c in col.card_order if c != card_id]}
            )
        del self._data.cards[card_id]
        self._save()
        return True

    def move_card(self, card_id: str, target_column_id: str, before_card_id: str | None) -> Card | None:
        card = self._data.cards.get(card_id)
        target_col = self._data.columns.get(target_column_id)
        if not card or not target_col:
            return None

        # remove from source
        src_col = self._data.columns.get(card.column_id)
        if src_col:
            self._data.columns[card.column_id] = src_col.model_copy(
                update={"card_order": [c for c in src_col.card_order if c != card_id]}
            )

        # insert into target
        order = [c for c in target_col.card_order if c != card_id]
        if before_card_id and before_card_id in order:
            idx = order.index(before_card_id)
            order.insert(idx, card_id)
        else:
            order.append(card_id)

        self._data.columns[target_column_id] = target_col.model_copy(update={"card_order": order})
        self._data.cards[card_id] = card.model_copy(update={"column_id": target_column_id})
        self._save()
        return self._data.cards[card_id]
