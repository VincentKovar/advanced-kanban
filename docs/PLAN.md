# Project Plan

## Status — Resume Here

Parts 1-7 are complete and verified (backend + frontend test suites green, manually smoke-tested end-to-end against the real FastAPI backend, not just mocks). **Next: Part 8 — AI Connectivity.**

Before starting Part 8, the user needs to supply an `OPENROUTER_API_KEY`. It must go in a gitignored `.env` (or `backend/.env`) — never hardcode it or commit it. No `.env` exists in the repo yet.

Quick orientation for a fresh session:
- Read `AGENTS.md` (root) for business requirements and technical decisions, including the noted SQLite→JSON deviation (approved in Part 5).
- Read `backend/AGENTS.md` and `frontend/AGENTS.md` for current architecture.
- Read `docs/DATABASE.md` for the persistence schema.
- Run backend tests: `cd backend && uv run pytest` (36 tests, ~99% coverage).
- Run frontend tests: `cd frontend && npm run test` (20 tests) and `npx playwright test` (8 tests, API mocked via `page.route()`, no live backend needed).

## Working Rules

- Keep the MVP simple and avoid extra features.
- Target at least `80%` unit test coverage for the code we add or change.
- Add integration tests where the behavior crosses boundaries such as UI to backend, persistence, auth, or AI calls.
- Prefer root-cause fixes over guesses if something fails.
- Keep docs concise and actionable.

## Part 1: Planning

Goal: turn this document into an executable checklist and document the current frontend app.

- [x] Expand each implementation phase with concrete substeps.
- [x] Include tests and success criteria for each phase.
- [x] Keep the checklist ordered so later phases depend on earlier ones.
- [x] Create `frontend/AGENTS.md` describing the current frontend architecture and code layout.
- [x] Review the plan with the user and get approval before starting implementation work.

Tests

- [x] Confirm `docs/PLAN.md` is readable and complete as a planning document.
- [x] Confirm `frontend/AGENTS.md` exists and accurately describes the current frontend.

Success criteria

- [x] The plan is specific enough that each phase can be executed without re-deciding the scope.
- [x] The frontend documentation reflects the current app, not the future app.

## Part 2: Scaffolding

Goal: set up the local full-stack baseline with Docker, FastAPI, and working start/stop scripts.

- [x] Create the backend application in `backend/` using FastAPI.
- [x] Add Docker support for running the backend and the future static frontend from one container image.
- [x] Add start and stop scripts in `scripts/` for macOS, Windows, and Linux.
- [x] Serve a simple static "hello world" page from the backend at `/`.
- [x] Add at least one backend API endpoint and call it from the served page.
- [x] Ensure the app can start locally from a fresh checkout with only the documented setup.

Tests

- [x] Backend unit tests for health and example API routes.
- [x] Smoke test that the static page loads from `/`.
- [x] Smoke test that the browser page can make the example API call successfully.
- [x] Docker build and run verification.

Success criteria

- [x] One local command starts the app and one local command stops it.
- [x] The browser shows the hello-world page.
- [x] The example API call succeeds end to end.

## Part 3: Add In Frontend

Goal: serve the built Next.js app statically through the backend so the Kanban demo appears at `/`.

- [x] Build the frontend as a static artifact.
- [x] Update the backend to serve the built frontend at `/`.
- [x] Keep the existing Kanban demo behavior intact.
- [x] Preserve the current visual style and use the existing color palette.

Tests

- [x] Frontend unit tests for board state and card movement.
- [x] Frontend integration tests for rendering the demo board.
- [x] E2E test that the app loads at `/` and shows the Kanban board.
- [x] Smoke test that the static build is what the backend serves.

Success criteria

- [x] The Kanban board is visible at `/` when the app is run through the backend.
- [x] The demo frontend still supports drag and drop, renaming, adding, and deleting cards.

## Part 4: Add A Fake User Sign In Experience

Goal: require a dummy login before showing the Kanban board.

- [x] Add a sign-in screen for the hardcoded credentials `user` / `password`.
- [x] Gate the Kanban board behind an authenticated session state.
- [x] Add a log out action that returns the user to the sign-in screen.
- [x] Keep the experience local-only and simple.

Tests

- [x] Unit tests for the auth state transitions.
- [x] Integration tests for successful and failed login.
- [x] E2E test that login is required before the board is visible.
- [x] E2E test that log out returns to the sign-in screen.

Success criteria

- [x] A user cannot see the board without logging in first.
- [x] The hardcoded credentials work exactly as documented.
- [x] Log out clears the session and hides the board.

## Part 5: Database Modeling

Goal: define the persistence model before writing the backend API.

- [x] Propose a JSON database schema for users, boards, columns, cards, and future expansion.
- [x] Document the schema and persistence approach in `docs/`.
- [x] Keep the schema minimal and aligned with the single-board MVP.
- [x] Review the document with the user and get sign off before implementation.

Tests

- [x] Validate the JSON schema document for completeness and consistency.
- [x] Confirm the schema supports the MVP actions: read, rename, move, add, delete, and auth-related lookups.

Success criteria

- [x] The persistence model is documented clearly enough to implement directly.
- [x] The design supports multiple users later without complicating the MVP.

## Part 6: Backend

Goal: add CRUD-style backend routes for reading and updating the Kanban state.

- [x] Add API routes to read the board for a signed-in user.
- [x] Add API routes to rename columns, move cards, add cards, edit cards, and delete cards.
- [x] Create the database file automatically if it does not exist.
- [x] Keep backend behavior deterministic and easy to test.

Tests

- [x] Backend unit tests for each route and board mutation.
- [x] Tests that the database file is created on first run.
- [x] Tests for invalid user/session cases.

Success criteria

- [x] The backend can fully persist and restore the board state.
- [x] The database is created automatically on a fresh machine or container.

## Part 7: Frontend + Backend

Goal: make the frontend use the backend API so the Kanban becomes persistent.

- [x] Replace local-only board state with API-backed state.
- [x] Update the UI after backend mutations succeed.
- [x] Keep drag and drop, editing, and card actions working against persisted data.
- [x] Surface backend failures in a simple and understandable way.

Tests

- [x] Integration tests for loading the board from the backend.
- [x] Integration tests for updating the board and reloading the page.
- [x] E2E tests covering the main Kanban interactions end to end.

Success criteria

- [x] The board state survives a page refresh and app restart.
- [x] The frontend remains responsive and does not lose data on normal use.

## Part 8: AI Connectivity

Goal: connect the backend to OpenRouter and verify basic request handling.

- [ ] Add backend support for OpenRouter using `OPENROUTER_API_KEY`.
- [ ] Use `openai/gpt-oss-120b` as the model.
- [ ] Add a simple connectivity check using a trivial prompt such as `2+2`.
- [ ] Keep the AI integration isolated from the board logic for now.

Tests

- [ ] Backend test that the OpenRouter client is configured correctly.
- [ ] Connectivity test that the model returns a sane answer for `2+2`.
- [ ] Failure-path test for missing or invalid API credentials.

Success criteria

- The backend can make a successful OpenRouter call locally.
- The integration is narrow and does not yet alter the board.

## Part 9: Structured AI Board Updates

Goal: send board context to the model and accept structured responses.

- [ ] Extend the backend AI call to include the current board JSON.
- [ ] Include the user question and conversation history in the model request.
- [ ] Define Structured Outputs for the user reply and an optional board update.
- [ ] Apply board changes only when the structured response explicitly requests them.
- [ ] Keep the response contract stable and documented.

Tests

- [ ] Backend tests for request payload construction.
- [ ] Backend tests for structured response parsing.
- [ ] Backend tests for optional board updates and no-op responses.
- [ ] Regression tests for malformed model output.

Success criteria

- The AI can answer questions using the board context.
- The backend safely applies only valid, structured board updates.

## Part 10: AI Sidebar UI

Goal: add a chat sidebar that can request AI help and refresh the board when the AI changes it.

- [ ] Add a sidebar chat widget to the frontend.
- [ ] Show conversation history and the latest AI response.
- [ ] Allow the user to ask the assistant to create, edit, or move cards.
- [ ] Refresh the Kanban automatically after an AI-driven update.
- [ ] Keep the UI polished but restrained.

Tests

- [ ] Unit tests for the sidebar chat state.
- [ ] Integration tests for sending a chat message and rendering the response.
- [ ] E2E tests that verify AI-triggered board refresh behavior with mocked responses.

Success criteria

- The sidebar works as part of the main app without breaking board interactions.
- AI-driven board changes appear in the UI automatically after the backend applies them.
