# Spec — Clinic Tokens (Project 2)

## Purpose
A single-page web app (HTML/CSS/JS, no build, no installs) for a small clinic to give token numbers and call the next patient to reduce crowding/arguments (one-day use). Data persists across refresh via browser storage (implemented in `ui.js`).

## In scope (from client brief)
- Book a token (name, phone)
- Cancel a token
- Call the next patient
- Call a specific waiting token early when needed (R8)
- Show all tokens with status: `waiting`, `called`, or `cancelled`

## Out of scope (do not build)
- Login, SMS, automatic new day

## Tech constraints (must follow)
- Only HTML, CSS, JavaScript. Normal script tags (no `type="module"`). No external libraries/build step.
- `index.html`: page markup/layout.
- `ui.js`: all DOM/event handling and `localStorage` read/write (create this file).
- `logic.js`: rules/logic only; must not touch the DOM or `localStorage`.
- Do **not** change `test-tool.js`, `tests.html`, or the given tests T1–T8 in `tests.js`.

## API contract (logic.js) — do not deviate (tests rely on this)
- `createClinic({ limit, tokens, nextToken })` returns an object. All optional.
  - Default `limit = 20` (normal).
  - `tokens` is saved/initial token data (shape below) when provided by the caller.
  - `nextToken` is the saved next number to issue (a positive integer). When it is valid and greater than `max(existing token) + 1`, it is used; otherwise the next number is derived as `max(existing token) + 1` (or `1` when there are no tokens).
- Returns:
  - `book({ name, phone }) -> { ok: true, token: number }` on success
  - `cancel(token) -> { ok: true }` on success
  - `callNext() -> { ok: true, token: number }` on success
  - `callToken(token) -> { ok: true, token: number }` on success (R8; call a specific waiting token early)
  - `getTokens() -> Array<{ token:number, name:string, phone:string, status:"waiting"|"called"|"cancelled" }>`
  - `getNextToken() -> number` — the next token number that would be issued (used by `ui.js` for persistence; the provided tests do not call it)
- On refusal (or “nobody waiting” for `callNext`) return `{ ok: false, error: "clear message" }` and make **no changes** to state.

## Rules (R1–R8)
- **R1:** Booking needs a name and a phone number. Tokens start at 1 and go up by 1 (monotonic per new booking). Cancelled numbers are never reused.
- **R2:** One phone number cannot have two **waiting** tokens at the same time. After a token for that phone is **called** or **cancelled**, the patient may book again. Phone is compared as the exact string entered (including spaces/dashes).
- **R3:** Daily limit is **20** patients by default (configurable via `limit`). The limit applies to **non-cancelled** tokens created in this day/session (count of tokens where `status !== "cancelled"`: i.e. `waiting` + `called` count toward the limit; `cancelled` do not). Booking is refused when that count is already >= `limit`.
- **R4:** Only a **waiting** token can be cancelled. A cancelled number is never used again.
- **R5:** “Call next” picks the **lowest token number** among tokens with `status === "waiting"` and marks it **called**.
- **R6:** If something is refused, or nobody is waiting, nothing changes and the UI shows a clear message (and the API returns `{ ok:false, error:"clear message" }`).
- **R7:** Data is still there after refreshing the page (persistence handled by `ui.js` using `localStorage`).
- **R8 (client change):** A specific **waiting** token can be called early (out of turn) when that patient is available before the lowest waiting token. Only a waiting token can be called early. Calling a token early marks that token `called` and makes no other changes. Calling a token that is not waiting (or does not exist) is refused with a clear message and changes nothing. R5 stays the same: `callNext()` still picks the lowest waiting token.

## Validation and default error messages (clear; intended defaults)
Input normalization/validation (minimal, no extra scope):
- `name` and `phone` are required: after trimming, non-empty. Whitespace-only is invalid.
- `phone` must be a valid phone format: only digits, spaces, `+`, `-`, and parentheses are allowed, and it must contain at least one digit. Letters/alphanumeric text is refused. (This keeps existing numeric/dashed test phones like `0300-1` valid.)

Default messages (use these unless you later change spec):
- Missing/blank name (book): `"Name is required."`
- Missing/blank phone (book): `"Phone is required."`
- Invalid phone format (book): `"Phone must contain only digits, spaces, +, -, or parentheses."`
- Duplicate waiting phone (R2): `"This phone already has a waiting token."`
- Over limit (R3): `"Daily limit reached (20)."` (message may mention the active limit if you prefer; default says 20)
- `cancel(token)`: token not found -> `"Token not found."`; token exists but not `waiting` -> `"Only waiting tokens can be cancelled."`
- `callNext()` with none waiting: `"No patients waiting."`
- `callToken(token)`: token not found -> `"Token not found."`; token exists but not `waiting` -> `"Only waiting tokens can be called early."`

## Data model (logical)
- `nextToken` (integer): next number to issue (starts at 1). Increment only when a booking succeeds.
- Token record: `{ token, name, phone, status }`, `status ∈ {"waiting","called","cancelled"}`.
- “Non-cancelled count” = number of records with `status !== "cancelled"` (used for R3).

## Persistence (R7) — `ui.js` responsibility
- Use a single `localStorage` key (e.g. `clinicTokensState`).
- Store JSON containing the full token list and `nextToken`: `{ nextToken: number, tokens: Array<{token,name,phone,status}> }`.
- On load: if saved data exists and is valid, pass `tokens` and `nextToken` into `createClinic({ limit: 20, tokens: ..., nextToken: ... })`. `logic.js` validates `nextToken` (it must be a positive integer greater than the highest existing token) and falls back to deriving it otherwise. `limit` is not persisted by default (defaults to 20).
- On every successful state change from user actions (book/cancel/callNext/callToken), persist `{ nextToken: getNextToken(), tokens: getTokens() }` from `logic.js`.

## UI expectations (minimal)
- `index.html` provides: book form (name, phone, submit), control to call next, control to cancel by token number (input + button), a visible message area for clear messages, and a list/table of all tokens (show token, name, phone, status). Order of list: by token number ascending (recommended).
- R8 UI: each **waiting** token shows a “Call early” action (beside that token). Clicking it calls that specific token early, shows a clear message, updates the list, and persists the state. Non-waiting tokens do not show a “Call early” action.

## Change log
- **Version 2 (R8, client change):** Added `callToken(token)` so staff can call a specific waiting token early (out of turn) when the next-in-line patient is unavailable. Only waiting tokens can be called early; refusals show a clear message and change nothing. `callNext()` behavior is unchanged (still lowest waiting token). UI adds a per-waiting-token “Call early” action.
