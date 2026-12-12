# AGENTS.md: rules for AI in this project

## How we work
- Read spec.md, plan.md and tasks.md before any work.
- Do not write app code until these three files are filled in.
- Do one task at a time. Stop after each task so I can check it.
- If a rule is missing or unclear, ask me. Do not guess.
- When a rule changes, update spec.md, plan.md and tasks.md before the code.

## Tech rules
- Use only HTML, CSS and JavaScript. Do not install anything. No build step.
- index.html: the page. Create ui.js for the buttons and for saving data with localStorage.
- logic.js: the rules only. It must not touch the page or localStorage.
- Load the files with normal script tags, not type="module".
- Do not change test-tool.js, tests.html or the given tests T1 to T8 in tests.js.

## Function names in logic.js (the tests use these names)
- `createClinic({ limit, tokens, nextToken })` returns an object with the functions below. All are optional. The normal limit is 20. `tokens`/`nextToken` are saved data.
- `book({ name, phone })` returns `{ ok: true, token: 1 }`
- `cancel(token)` returns `{ ok: true }`
- `callNext()` returns `{ ok: true, token: 1 }`
- `callToken(token)` returns `{ ok: true, token: 1 }` (R8: call a specific waiting token early)
- `getTokens()` returns a list like `[{ token: 1, name, phone, status: "waiting" }]`
- `getNextToken()` returns the next token number (used by ui.js for persistence)
- Status is "waiting", "called" or "cancelled"
- When something is refused, return `{ ok: false, error: "clear message" }`

## My rules (add 3 to 5 of your own)
Write rules about HOW AI should work, not new features.
- Do not change unrelated files. For every change, create a Git branch from the correct parent (use the dependency branch as parent if the work depends on it) and keep it synced with that parent; when the change is done, commit it with a clear, proper commit message.
- Do not change contract or test files. In particular, never modify `test-tool.js`, `tests.html`, or the given T1–T8 in `tests.js`; do not change the required `logic.js` API/return shapes/messages contract except by updating `spec.md`, `plan.md`, and `tasks.md` first (and only when explicitly asked).
- After each task, report a clear result summary: what changed (files), how to verify, and any risks/blockers; then stop and wait for your review before starting the next task.
- Restate assumptions before changing files. If anything is unclear or could be interpreted multiple ways, ask first instead of guessing (especially about UI details, messages, or persistence choices not already specified).
