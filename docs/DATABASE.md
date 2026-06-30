# Database Schema

The app persists state in a single JSON file (`db.json`) managed by the backend. The file is created automatically on first run.

## Top-Level Structure

```json
{
  "users":   { "<user-id>":   { ...User   } },
  "boards":  { "<board-id>":  { ...Board  } },
  "columns": { "<column-id>": { ...Column } },
  "cards":   { "<card-id>":   { ...Card   } }
}
```

All collections are keyed maps (not arrays) for O(1) lookup by id.

## Entities

### User

```json
{
  "id": "u-1",
  "username": "user",
  "password_hash": "<bcrypt hash>",
  "board_id": "b-1"
}
```

- `board_id` points to the user's single board. Change to `board_ids` when multi-board support is needed.

### Board

```json
{
  "id": "b-1",
  "owner_id": "u-1",
  "column_order": ["col-1", "col-2", "col-3", "col-4", "col-5"]
}
```

- `column_order` is the authoritative sequence of columns. Reordering columns is a single array write here.

### Column

```json
{
  "id": "col-1",
  "board_id": "b-1",
  "title": "Backlog",
  "card_order": ["card-1", "card-2"]
}
```

- `card_order` is the authoritative sequence of cards within this column. Moving a card updates `card_order` on the source and target columns.

### Card

```json
{
  "id": "card-1",
  "column_id": "col-1",
  "title": "Align roadmap themes",
  "detail": "Draft quarterly themes with impact statements and metrics."
}
```

- `column_id` is denormalized for fast lookup without scanning all columns.

## MVP Action Map

| Action          | Writes                                                          |
|-----------------|-----------------------------------------------------------------|
| Auth lookup     | Read `users` by username                                        |
| Load board      | Read `boards[id]` → `columns` → `cards`                        |
| Rename column   | `columns[id].title`                                             |
| Add card        | Insert into `cards`; append to `columns[id].card_order`         |
| Delete card     | Delete from `cards`; remove from `columns[id].card_order`       |
| Move card       | `cards[id].column_id`; update `card_order` on source and target |

## Seed Data

On first run the backend creates `db.json` with one user (`user` / `password`) and the demo board matching the current frontend state.

## Notes

- Passwords are stored as bcrypt hashes, never plaintext.
- No timestamps in the MVP; add `created_at` / `updated_at` per entity when needed.
- The file is written atomically (write to a temp file, then rename) to avoid corruption on crash.
