# Tasks — Clinic Tokens (Project 2)

Follow AGENTS.md: read `spec.md`, `plan.md`, `tasks.md` before work. Do **one task at a time** and stop after each task for review. Do **not** write app code until these three files are filled in (this file is part of that set). If something is unclear, ask—do not guess. If rules change, update `spec.md`, `plan.md`, `tasks.md` first.

**Constraints reminders:** Only HTML/CSS/JS, no installs/build, normal script tags (no modules). `logic.js` = rules only (no DOM, no `localStorage`). `ui.js` = UI + `localStorage`. Do **not** change `test-tool.js`, `tests.html`, or the given tests T1–T8 in `tests.js`.

## Tasks
- [x] **T0 — Specs/plans reviewed and approved**
  - Check: `spec.md`, `plan.md`, `tasks.md` reflect Project 2 (Clinic Tokens), the API contract, R1–R7, and the defaults you approved. No app implementation started yet beyond these docs.
  - **Done:** Approved by you after review; docs were later extended for `nextToken` persistence under T3b.

- [x] **T1 — Build `index.html` UI shell (no business logic yet)**
  - Add a clear layout: Book form (name, phone), Call Next button, Cancel section (token number input + button), a message area, and a tokens list/table (columns: token, name, phone, status).
  - Include script tags for `logic.js` and `ui.js` (normal tags). Do not add modules.
  - Check: page loads without JS errors related to missing files once `ui.js` exists (or note placeholder). No test files changed.
  - **Done:** commit `4a0d53c` (branch `task/t1-ui-shell`).

- [x] **T2 — Implement `logic.js` (`createClinic`) to match contract**
  - Implement `createClinic({ limit, tokens })` returning `{ book, cancel, callNext, getTokens }`.
  - Enforce R1–R6 behaviors and validation/default messages as in `spec.md` (trimmed name/phone required; exact phone match for duplicate waiting; non-cancelled count vs limit; cancel only waiting; callNext lowest waiting token; refusals return `{ok:false,error:"..."}` with no state change).
  - Check: logic has no DOM and no `localStorage` usage. Manually reason against T1–T8 scenarios.
  - **Done:** commit `39b7609` (branch `task/t2-logic`). No DOM/storage; T1–T8 pass.

- [x] **T3 — Implement `ui.js` (wiring + rendering + persistence)**
  - Create `ui.js`. On load, read `localStorage` key (e.g. `clinicTokensState`), safely parse, initialize clinic state via `createClinic({ limit: 20, tokens: ... })` preserving numbering/history per `plan.md`.
  - Wire Book/Call Next/Cancel actions to `logic.js`, show clear messages in the message area, re-render the token list (sorted by token asc), and persist state after successful changes.
  - Check: refresh keeps data (R7). Refusals show clear messages and do not change list/state.
  - **Done:** commit `fe7e375` (branch `task/t3-ui-persistence`). 8/8 given tests pass; UI smoke-checked.

- [x] **T3b — Persistence cleanup: use the saved `nextToken`**
  - Add optional `nextToken` support to `createClinic` and expose `getNextToken()`; persist `{ nextToken, tokens }` from `ui.js` and pass both back on load instead of storing an unused field.
  - Update `spec.md` / `plan.md` first (done on branch `task/t3b-nexttoken-persistence`).
  - Check: refresh keeps numbering/history (R7, R1/T6); saved `nextToken` ahead of history is preserved; invalid `nextToken` falls back safely; T1–T8 still pass.
  - **Done:** branch `task/t3b-nexttoken-persistence` (docs commit `7393b53`). Verified: Node 8/8 + `nextToken` edge cases (ahead used; behind/non-integer/string/null/0 ignored); browser over local HTTP shows rows survive reload; saved `nextToken = 10` issues token 10 and stores 11; `logic.js` has no DOM/storage.

- [x] **T4 — Manual smoke test (before running automated tests)**
  - Verify: first book -> token 1, second -> token 2 (R1). Duplicate waiting phone refused (R2). With limit set to 3 via test/setup path behavior matches T4 idea? Or at minimum test flow: book up to limit rules, cancel token 2 then next book gives token 4 (T6). Call next picks lowest waiting (T7). Call next when none gives clear message (T8).
  - Check: no console errors; UI updates correctly.
  - **Done:** browser smoke test: tokens 1–2 booked; duplicate waiting phone refused with clear message and no row change; token 1 cancelled; call next chose token 2; rebooking a cancelled phone got token 11; list/status messages updated; no console errors. (Limit flow covered by given tests T4/T6.)

- [x] **T5 — Run tests and confirm pass**
  - Open `tests.html` in a browser. Confirm T1–T8 all pass.
  - Check: `test-tool.js`, `tests.html`, and given T1–T8 in `tests.js` remain unchanged.
  - **Done:** `tests.html` in browser reports **8 of 8 tests passed**; test files unchanged (`git diff` clean for them).

- [x] **T6 — Final review / cleanup**
  - Review code against `AGENTS.md` and `spec.md` (no extra features, messages clear, files in correct places).
  - Check: ready for commit/stage per your workflow (you decide commit message/timing).
  - **Done:** branch `task/t6-final-review`. Reviewed `index.html`, `logic.js`, `ui.js`, docs: no extra features; `logic.js` has no DOM/`localStorage`; normal script tags only; messages clear; test files unchanged. Re-ran given tests: 8/8 in Node and `tests.html` in browser. Working tree clean before this docs-only status commit.

## Step 5 — Client change (R8)

- [x] **T7 — Update specs/docs for R8 (before code)**
  - Add R8 to `spec.md` (rule, API contract for `callToken`, messages, UI/persistence notes, change log).
  - Update `plan.md` (logic/UI/persistence flow + Step 5 plan).
  - Update `tasks.md` (this task list).
  - Update `AGENTS.md` function list to include `callToken(token)` (contract extension documented in spec first).
  - Check: docs agree on R8 behavior and no app code changed yet for R8.

- [x] **T8 — Add R8 tests (T9, T10) then implement**
  - Add T9/T10 at bottom of `tests.js` (do not touch T1–T8). One test checks the core early-call case; one checks a refusal/special case where nothing changes.
  - Implement `callToken(token)` in `logic.js` (rules only).
  - Add per-waiting-token “Call early” button in `ui.js`/`index.html`; show clear messages; persist after success. Keep UI changes small.
  - Check: T1–T10 pass (Node VM run: 10/10). Manual UI smoke still recommended in browser (`tests.html` + main page).
