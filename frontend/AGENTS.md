# Frontend Overview

## Current State

The `frontend/` directory is a Next.js App Router app for a Kanban board, gated behind a sign-in screen, with board state backed by the FastAPI backend (see `backend/AGENTS.md`). It builds as a static export (`output: "export"` in `next.config.ts`) and is served by the backend at `/`.

## Main Entry Points

- `src/app/page.tsx` — auth gate. Shows `SignInForm` when signed out; once signed in, shows a top bar (username + log out) and `KanbanBoard`.
- `src/app/layout.tsx` sets fonts and page metadata.
- `src/app/globals.css` defines the project color palette and global styles.

## Core Components

- `src/components/SignInForm.tsx` — login form. Validates locally first (`src/lib/auth.ts`), then calls the backend login API (`src/lib/api.ts`) to get a real `user_id`.
- `src/components/KanbanBoard.tsx` — owns board state. Loads the board from the API on mount, calls the backend on every mutation (rename/add/delete/move) with optimistic local updates, shows a loading state and an error banner (`role="alert"`) on failure.
- `src/components/KanbanColumn.tsx` — renders a single column, its cards, and the add-card form.
- `src/components/KanbanCard.tsx` — renders a draggable card with a remove action.
- `src/components/KanbanCardPreview.tsx` — renders the drag overlay preview.
- `src/components/NewCardForm.tsx` — handles creating a new card in a column.

## Data and Behavior

- `src/lib/auth.ts` — local credential validator (`signIn`/`signOut`) for fast feedback; the real session (`userId`) comes from the backend.
- `src/lib/api.ts` — typed fetch wrapper for all backend endpoints (login, get board, rename column, add/delete/move card). Sends `X-User-Id` header on board calls.
- `src/lib/kanban.ts` — `Card`/`Column`/`BoardData` types, `fromApiBoard` (transforms the backend's keyed-map response into the frontend's array-based shape), and `moveCard` (local drag-and-drop reordering logic).
- The board:
  - Renames columns
  - Drags cards within and across columns
  - Adds cards
  - Removes cards
  - All mutations persist to the backend; board data survives page refresh and app restart.
- Auth session itself is in-memory only (resets on refresh) — this is intentional per Part 4's scope; only the board data persists.

## Testing

- Unit tests: `src/lib/kanban.test.ts`, `src/lib/auth.test.ts`.
- Integration tests (mock `fetch`): `src/components/KanbanBoard.test.tsx`, `src/components/SignInForm.test.tsx`.
- E2E tests (mock the API via Playwright `page.route()`, no live backend needed): `tests/kanban.spec.ts`, `tests/auth.spec.ts`.
- The frontend uses Vitest, Testing Library, and Playwright.

## Styling

- The app uses Tailwind CSS v4 and CSS variables for the project palette.
- Project colors:
  - Accent yellow: `#ecad0a`
  - Blue primary: `#209dd7`
  - Purple secondary: `#753991`
  - Dark navy: `#032147`
  - Gray text: `#888888`

## Notes For Future Work

- Preserve the existing color system and typography unless the plan explicitly changes them.
- Part 8+ will add an AI sidebar — keep board mutation logic in `KanbanBoard.tsx` reusable so AI-driven updates can trigger the same refresh path.
- Update this file when the frontend architecture changes in a meaningful way.
