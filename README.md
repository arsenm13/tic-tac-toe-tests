# Tic-Tac-Toe — E2E Test Suite (Playwright + TypeScript)

End-to-end tests for the Tic-Tac-Toe SUT (`app/index.html`).
See **[TEST_PLAN.md](./TEST_PLAN.md)** for the approach and **[TEST_CASES.md](./TEST_CASES.md)**
for the full case catalogue (automated + manual).

## Quick start
```bash
npm install
npx playwright install chromium   # download the browser (first run only)
npm test                          # run the suite
```

The SUT is served automatically: Playwright's `webServer` starts `server.mjs`
(a zero-dependency static server) on `http://localhost:5173` before the tests and
stops it afterwards. No manual server step is needed.

Useful variations:
```bash
npm run test:headed                        # watch it run in the browser
npm run test:ui                            # Playwright UI mode
npx playwright test tests/game.spec.ts     # one file
npx playwright test -g "player can win"     # one test by title
npm run report                             # open the last HTML report
```

## What's automated
The task asks to automate the **critical flows**, so the suite is exactly that —
**9 tests** across 3 files:

| File | Tests | Covers |
|------|-------|--------|
| `auth.spec.ts` | 3 | register a new account, log in, reject an unknown login |
| `game.spec.ts` | 4 | win, loss, draw, and that the computer responds |
| `recording.spec.ts` | 2 | a win updates the score, and a finished game appears in history |

Everything else (name validation, theme/language, persistence, profile rename,
account deletion, hint, reset, …) is written up in `TEST_CASES.md` and marked
**Manual** — a full catalogue, just not automated. Each automated case there is
tagged with the spec file that covers it.

Runs on **Chromium only**. The Page Object and fixtures aren't browser-specific, so
adding Firefox/WebKit later is just two more lines in `playwright.config.ts`.

## Project layout
```
.
├── app/index.html            # the System Under Test (served over HTTP)
├── server.mjs                # tiny static server used by Playwright
├── playwright.config.ts      # config (baseURL, webServer, Chromium project)
├── tsconfig.json
├── tests/
│   ├── fixtures.ts           # `app` and `deterministicApp` fixtures
│   ├── pages/AppPage.ts      # Page Object: testid locators + flow helpers
│   ├── auth.spec.ts
│   ├── game.spec.ts
│   └── recording.spec.ts
├── TEST_PLAN.md
└── TEST_CASES.md
```

## How it's built

**Selectors.** The app exposes a `data-testid` on every interactive element, so the
suite uses `page.getByTestId(...)` exclusively. Tests stay readable and survive
markup/styling changes.

**Page Object.** `AppPage` wraps the locators and the multi-step flows (register,
login, play a move, navigate). Specs read as user intent, not DOM plumbing.

**Test isolation.** Each test runs in its own browser context, so `localStorage`
(`ttt:users`, `ttt:session`, `ttt:theme`, `ttt:lang`) starts clean. No ordering
dependencies; safe to run in parallel.

**Deterministic game outcomes.** The player is X and moves first; the computer is O.
On *easy* difficulty the computer picks a random empty cell, which would make a
result-based test flaky. The `deterministicApp` fixture pins `Math.random()` to `0`
before the page loads (via `addInitScript`), so the computer always takes the first
empty cell. That makes these sequences repeatable:

| Outcome | Player (X) moves | Why |
|---|---|---|
| Win  | 0, 3, 6        | X completes the left column (computer plays 1, 2) |
| Loss | 4, 8, 7        | computer completes the top row 0, 1, 2 |
| Draw | 1, 3, 4, 6, 8  | board fills with no line |

**Waiting.** After the player moves, the computer is "busy" for ~450 ms. Helpers wait
on the status element's `data-status` leaving the `computer-thinking` state instead
of using fixed sleeps, so tests are robust without being slow.
