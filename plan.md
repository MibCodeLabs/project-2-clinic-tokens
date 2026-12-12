# Plan — Clinic Tokens (Project 2)

## Goal
Implement Project 2 to satisfy `spec.md` and pass the existing tests T1–T8 in `tests.js` without modifying test files. For the Step 5 client change, add R8 (call a specific waiting token early) while keeping all old behavior/tests working.

## Tech & files
- Stack: HTML, CSS, vanilla JavaScript only. No modules, no build, no installs. Load scripts with normal `<script>` tags in `index.html`.
- Files:
  - `index.html`: page structure and script includes (add `ui.js`).
  - `logic.js`: business rules only (no DOM, no `localStorage`). Exports/defines `createClinic` per contract.
  - `ui.js` (to be created): DOM events, rendering, messages, `localStorage` persistence, creates/uses the `createClinic` instance.
  - Untouched: `test-tool.js`, `tests.html`, `tests.js` (given T1–T8).

## Data & state (logic.js)
- Inside `createClinic({ limit = 20, tokens = [], nextToken })`:
  - Maintain `limit` (number).
  - Maintain an internal list of token records `{ token, name, phone, status }`.
  - Derive `nextToken` = (`max(existing token numbers) + 1`) if `tokens` provided and non-empty else `1`; if the optional saved `nextToken` is a positive integer greater than that derived value, use the saved value (so a stored sequence ahead of the history is preserved).
- `getTokens()` returns a shallow copy/list in a stable form (array of objects) representing current tokens (order not required by contract; UI may sort by token asc).
- `getNextToken()` returns the current internal `nextToken` as a number (extra helper used by `ui.js` for persistence; not called by the given tests).
- `book({ name, phone })`:
  - Validate trimmed `name` and trimmed `phone` non-empty; else `{ ok:false, error:"Name is required." }` or `"Phone is required."`.
  - Validate phone format with regex (allowed chars: digits/spaces/+/-/(), and must contain at least one digit). If invalid => `{ ok:false, error:"Phone must contain only digits, spaces, +, -, or parentheses." }`.
  - If any record has `status === "waiting"` and same `phone` (exact string) => `{ ok:false, error:"This phone already has a waiting token." }`.
  - Let `nonCancelledCount = tokens.filter(t => t.status !== "cancelled').length`. If `nonCancelledCount >= limit` => `{ ok:false, error:"Daily limit reached (20)." }` (or include limit in message if desired; keep clear).
  - Create `{ token: nextToken, name: (trimmed), phone, status: "waiting" }`, push, `nextToken++`, return `{ ok:true, token }`.
- `cancel(tokenNumber)`:
  - Find record by token number. If not found => `{ ok:false, error:"Token not found." }`.
  - If `status !== "waiting"` => `{ ok:false, error:"Only waiting tokens can be cancelled." }`.
  - Set status to `"cancelled"`, return `{ ok:true }`.
- `callNext()`:
  - Among records with `status === "waiting"`, pick the one with smallest `token`. If none => `{ ok:false, error:"No patients waiting." }`.
  - Set its status to `"called"`, return `{ ok:true, token }`.
- `callToken(tokenNumber)` (R8):
  - Find record by token number. If not found => `{ ok:false, error:"Token not found." }`.
  - If `status !== "waiting"` => `{ ok:false, error:"Only waiting tokens can be called early." }`.
  - Set its status to `"called"`, return `{ ok:true, token: tokenNumber }`. No other records change.

## Persistence (ui.js)
- Key: `clinicTokensState` (JSON).
- Payload: `{ nextToken, tokens }` where `nextToken = clinic.getNextToken()` and `tokens = clinic.getTokens()`.
- Flow:
  - On load: read `localStorage`, parse safely; if valid, initialize `createClinic({ limit: 20, tokens: parsed.tokens, nextToken: parsed.nextToken })`. `logic.js` validates the saved `nextToken` and derives it if invalid.
  - After any successful `book`/`cancel`/`callNext`/`callToken`, save `{ nextToken: clinic.getNextToken(), tokens: clinic.getTokens() }` to `localStorage`.
- `logic.js` stays free of storage/DOM; `ui.js` never computes `nextToken` itself.

## UI flow (ui.js + index.html)
- Render token list (sorted by token asc) with token, name, phone, status, and an action area.
- Show a message area for success/error/“clear message”.
- Book form: on submit, call `book({name, phone})`, show result message, re-render, persist.
- Call next button: call `callNext()`, show message, re-render, persist.
- Cancel: input token number + button; call `cancel(number)`, show message, re-render, persist.
- R8 call early: for each **waiting** token row, show a small “Call early” button. On click, call `callToken(token)`, show message, re-render, persist. Non-waiting rows show no call-early action.
- On page load: load saved state, create clinic instance, render.

## Step 5 (client change R8)
1. Update `spec.md`, `plan.md`, `tasks.md` first (add R8 + change log + task/test plan).
2. Add T9/T10 in `tests.js` for R8 (one core case, one refusal/special case). Do not touch T1–T8 or test files.
3. Implement `callToken` in `logic.js` and the per-row “Call early” button in `ui.js`/`index.html` (minimal UI polish only).
4. Run/verify T1–T10 all pass and manually smoke-check the UI.

## Implementation order (one task at a time; stop after each)
1. Finalize `spec.md`, `plan.md`, `tasks.md` (this step) and get review/approval.
2. Update `index.html` structure (form, call next, cancel controls, message area, list container) and include `ui.js` (no logic changes yet beyond markup).
3. Implement `logic.js` (`createClinic`, all methods, validations, rules) to match contract/spec.
4. Implement `ui.js`: load/save `localStorage`, wire UI events, render list/messages.
5. Manual verification against R1–R7 and the 8 test scenarios (mentally) then open `tests.html` and confirm T1–T8 pass (do not change tests).
