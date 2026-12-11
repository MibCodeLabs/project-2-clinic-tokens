# Plan — Clinic Tokens (Project 2)

## Goal
Implement Project 2 to satisfy `spec.md` and pass the existing tests T1–T8 in `tests.js` without modifying test files.

## Tech & files
- Stack: HTML, CSS, vanilla JavaScript only. No modules, no build, no installs. Load scripts with normal `<script>` tags in `index.html`.
- Files:
  - `index.html`: page structure and script includes (add `ui.js`).
  - `logic.js`: business rules only (no DOM, no `localStorage`). Exports/defines `createClinic` per contract.
  - `ui.js` (to be created): DOM events, rendering, messages, `localStorage` persistence, creates/uses the `createClinic` instance.
  - Untouched: `test-tool.js`, `tests.html`, `tests.js` (given T1–T8).

## Data & state (logic.js)
- Inside `createClinic({ limit = 20, tokens = [] })`:
  - Maintain `limit` (number).
  - Maintain an internal list of token records `{ token, name, phone, status }`.
  - Maintain `nextToken` = (`max(existing token numbers) + 1`) if `tokens` provided and non-empty else `1` (so restored history keeps sequence).
- `getTokens()` returns a shallow copy/list in a stable form (array of objects) representing current tokens (order not required by contract; UI may sort by token asc).
- `book({ name, phone })`:
  - Validate trimmed `name` and trimmed `phone` non-empty; else `{ ok:false, error:"Name is required." }` or `"Phone is required."`.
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

## Persistence (ui.js)
- Key: `clinicTokensState` (JSON).
- Payload idea: `{ nextToken, tokens }` where `tokens` is the array from `getTokens()`-equivalent saved state (or the internal list serialized). Ensure `nextToken` is preserved correctly on reload.
- Flow:
  - On load: read `localStorage`, parse safely; if valid, initialize `createClinic({ limit: 20, tokens: parsed.tokens })` and restore `nextToken` behavior by passing reconstructed `tokens` that include all records (so `nextToken` becomes max+1) OR store `nextToken` separately and rebuild carefully. Preferred: store `{ nextToken, tokens }` and when restoring, set internal state to those `tokens` and `nextToken = stored.nextToken` (so sequence continues). (Plan must be consistent; implementer chooses concrete approach but must satisfy R1/R7/T6 behavior.)
  - After any successful `book`/`cancel`/`callNext`, read latest state from `logic` (`getTokens()`) and the current `nextToken` (if tracked in `ui`) and save to `localStorage`.
- `logic.js` stays free of storage/DOM.

## UI flow (ui.js + index.html)
- Render token list (sorted by token asc) with token, name, phone, status.
- Show a message area for success/error/“clear message”.
- Book form: on submit, call `book({name, phone})`, show result message, re-render, persist.
- Call next button: call `callNext()`, show message, re-render, persist.
- Cancel: input token number + button; call `cancel(number)`, show message, re-render, persist.
- On page load: load saved state, create clinic instance, render.

## Implementation order (one task at a time; stop after each)
1. Finalize `spec.md`, `plan.md`, `tasks.md` (this step) and get review/approval.
2. Update `index.html` structure (form, call next, cancel controls, message area, list container) and include `ui.js` (no logic changes yet beyond markup).
3. Implement `logic.js` (`createClinic`, all methods, validations, rules) to match contract/spec.
4. Implement `ui.js`: load/save `localStorage`, wire UI events, render list/messages.
5. Manual verification against R1–R7 and the 8 test scenarios (mentally) then open `tests.html` and confirm T1–T8 pass (do not change tests).
