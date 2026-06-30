from pathlib import Path

import pytest

from app.db import Database


@pytest.fixture
def db(tmp_path: Path) -> Database:
    return Database(tmp_path / "db.json")


def test_creates_db_file_on_first_run(tmp_path: Path) -> None:
    path = tmp_path / "db.json"
    assert not path.exists()
    Database(path)
    assert path.exists()


def test_seed_contains_one_user(db: Database) -> None:
    user = db.authenticate("user", "password")
    assert user is not None
    assert user.username == "user"


def test_seed_wrong_password_returns_none(db: Database) -> None:
    assert db.authenticate("user", "wrong") is None


def test_seed_unknown_user_returns_none(db: Database) -> None:
    assert db.authenticate("nobody", "password") is None


def test_seed_board_has_five_columns(db: Database) -> None:
    user = db.authenticate("user", "password")
    assert user is not None
    board = db.get_board(user.board_id)
    assert board is not None
    assert len(board.column_order) == 5


def test_seed_cards_exist(db: Database) -> None:
    user = db.authenticate("user", "password")
    assert user is not None
    cards = db.get_cards_for_board(user.board_id)
    assert len(cards) == 8


def test_db_reloads_from_file(tmp_path: Path) -> None:
    path = tmp_path / "db.json"
    db1 = Database(path)
    db1.rename_column("col-1", "Renamed")
    db2 = Database(path)
    cols = db2.get_columns_for_board("b-1")
    assert cols["col-1"].title == "Renamed"


def test_rename_column(db: Database) -> None:
    col = db.rename_column("col-1", "New Name")
    assert col is not None
    assert col.title == "New Name"


def test_rename_column_missing_returns_none(db: Database) -> None:
    assert db.rename_column("nonexistent", "X") is None


def test_add_card(db: Database) -> None:
    card = db.add_card("col-1", "My card", "Some detail")
    assert card is not None
    assert card.title == "My card"
    assert card.column_id == "col-1"
    cols = db.get_columns_for_board("b-1")
    assert card.id in cols["col-1"].card_order


def test_add_card_missing_column_returns_none(db: Database) -> None:
    assert db.add_card("nonexistent", "X", "") is None


def test_delete_card(db: Database) -> None:
    assert db.delete_card("card-1") is True
    cards = db.get_cards_for_board("b-1")
    assert "card-1" not in cards
    cols = db.get_columns_for_board("b-1")
    assert "card-1" not in cols["col-1"].card_order


def test_delete_card_missing_returns_false(db: Database) -> None:
    assert db.delete_card("nonexistent") is False


def test_move_card_to_another_column(db: Database) -> None:
    card = db.move_card("card-1", "col-2", None)
    assert card is not None
    assert card.column_id == "col-2"
    cols = db.get_columns_for_board("b-1")
    assert "card-1" not in cols["col-1"].card_order
    assert "card-1" in cols["col-2"].card_order


def test_move_card_before_specific_card(db: Database) -> None:
    db.move_card("card-1", "col-2", "card-3")
    cols = db.get_columns_for_board("b-1")
    order = cols["col-2"].card_order
    assert order.index("card-1") < order.index("card-3")


def test_move_card_within_same_column(db: Database) -> None:
    db.move_card("card-2", "col-1", "card-1")
    cols = db.get_columns_for_board("b-1")
    order = cols["col-1"].card_order
    assert order.index("card-2") < order.index("card-1")


def test_move_card_missing_returns_none(db: Database) -> None:
    assert db.move_card("nonexistent", "col-1", None) is None


def test_move_card_missing_target_column_returns_none(db: Database) -> None:
    assert db.move_card("card-1", "nonexistent", None) is None
