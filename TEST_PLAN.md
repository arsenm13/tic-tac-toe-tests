# Test Plan — Tic-Tac-Toe

## About the app
You log in with a display name, then you can:

- play against the computer (easy / medium / hard)
- see your profile with win/loss/draw counts, rename yourself, or delete the account
- look at a history of past games
- switch the theme (light/dark) and the language (English / Persian)

## What I'm going to focus on
The game engine and the account stuff are where bugs would actually hurt, so that's
where I'll put most of the effort:

- the game result is correct (win / loss / draw)
- login + registration, including the validation messages
- scores and history get recorded correctly
- the basic board rules (X goes first, you can't click a taken cell, etc.)

Theme/language and persistence are lower priority — I'll still cover them, just with
fewer cases.

## What I'm leaving out
- No backend/API testing — there isn't one.
- No visual/pixel testing.
- No performance or security testing — out of scope for a single-player local app.

## A couple of things worth knowing
- The player is always **X and moves first**; the computer is **O** and answers after
  a short delay.
- On *easy* the computer just picks a random free cell. That's a problem for tests
  that need a specific outcome, so for those I'll pin `Math.random` to 0 — then the
  computer always takes the first free cell and the games become repeatable.
  The three sequences I plan to use:
  - win: X → 0, 3, 6
  - loss: X → 4, 8, 7
  - draw: X → 1, 3, 4, 6, 8
- Names have to be at least 2 characters and unique.

## Tooling
Playwright + TypeScript. I'm picking it because of the built-in waiting (no manual
sleeps), it runs the same tests on Chromium/Firefox/WebKit, and the traces make
failures easy to debug. Selectors will all go through the `data-testid` attributes
the app already exposes. Each test runs in a fresh browser context so localStorage
starts empty and tests don't step on each other.

## Done when
All the auth and game tests pass on Chromium with no known bugs in those areas.
