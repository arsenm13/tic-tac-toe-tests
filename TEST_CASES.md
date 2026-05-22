# Test Cases

The task asks to automate the **critical flows**, not everything — so only those are
in the suite. Each case is tagged:

- **Automated: <file>** — covered by a spec file.
- **Manual** — written down here, but not automated (lower risk / lower priority).

The critical, automated set is: get into the app (register / login / rejected login),
the game engine (win / loss / draw / computer responds), and that a finished game is
recorded (score + history). Preconditions are only written when the case needs more
than just having the app open.

---

## Login / Register

### TC-AUTH-01 — Registration form is the default screen
**Steps:**
1. Open the app.

**Expected:** The "Create Account" form is shown, with a name field and a register button.
**Manual**

### TC-AUTH-02 — Register a new account
**Steps:**
1. Enter a new, valid name.
2. Submit the form.

**Expected:** The game (play) screen opens and the greeting shows the entered name.
**Automated:** auth.spec.ts

### TC-AUTH-03 — Empty name is rejected
**Steps:**
1. Leave the name field empty.
2. Submit the form.

**Expected:** Error "Please enter a name." is shown and the form stays open.
**Manual**

### TC-AUTH-04 — Name shorter than 2 characters is rejected
**Steps:**
1. Enter a single character (e.g. "A").
2. Submit the form.

**Expected:** Error "Name must be at least 2 characters."
**Manual**

### TC-AUTH-05 — Registering an existing name is rejected
**Preconditions:** An account with the name "Duplicate" already exists.
**Steps:**
1. On the register form, enter "Duplicate".
2. Submit the form.

**Expected:** An "already taken" error is shown; the form stays open.
**Manual**

### TC-AUTH-06 — Log in with an existing account
**Preconditions:** An account with the name "Mina" already exists.
**Steps:**
1. Switch to login mode.
2. Enter "Mina".
3. Submit the form.

**Expected:** The game screen opens; the greeting shows "Mina".
**Automated:** auth.spec.ts

### TC-AUTH-07 — Log in with an unknown account is rejected
**Steps:**
1. Switch to login mode.
2. Enter a name that doesn't exist.
3. Submit the form.

**Expected:** Error "No account with this name. Please register."
**Automated:** auth.spec.ts

### TC-AUTH-08 — Switch between register and login
**Steps:**
1. Click the switch-mode link.

**Expected:** The form swaps between register and login (and back when clicked again).
**Manual**

### TC-AUTH-09 — Log out
**Preconditions:** Logged in.
**Steps:**
1. Click Log Out.

**Expected:** Returns to the login form.
**Manual**

---

## Playing a game

> For the win / loss / draw cases the computer AI is pinned (Math.random = 0) so the
> opponent's moves are repeatable. See the test plan for the why.

### TC-GAME-01 — Player wins
**Preconditions:** Logged in, easy difficulty, AI pinned.
**Steps:**
1. Play cell 0.
2. Play cell 3.
3. Play cell 6.

**Expected:** Status reads "You win!"; cells 0, 3, 6 are X.
**Automated:** game.spec.ts

### TC-GAME-02 — Player loses
**Preconditions:** Logged in, easy difficulty, AI pinned.
**Steps:**
1. Play cell 4.
2. Play cell 8.
3. Play cell 7.

**Expected:** Status reads "Computer wins."; the top row (0, 1, 2) is O.
**Automated:** game.spec.ts

### TC-GAME-03 — Game ends in a draw
**Preconditions:** Logged in, easy difficulty, AI pinned.
**Steps:**
1. Play cells 1, 3, 4, 6, 8 in that order.

**Expected:** Status reads "Draw"; the board is full.
**Automated:** game.spec.ts

### TC-GAME-04 — Computer responds to a move
**Preconditions:** Logged in.
**Steps:**
1. Play any cell.

**Expected:** The computer takes a cell of its own (one cell becomes O).
**Automated:** game.spec.ts

### TC-GAME-05 — A taken cell cannot be played again
**Preconditions:** At least one move has been made.
**Steps:**
1. Click a cell that is already filled.

**Expected:** Nothing changes — the cell is disabled.
**Manual**

### TC-GAME-06 — New Game clears the board
**Preconditions:** At least one move has been made.
**Steps:**
1. Click New Game.

**Expected:** All cells are empty again.
**Manual**

### TC-GAME-07 — Reset clears the board
**Preconditions:** At least one move has been made.
**Steps:**
1. Click Reset.

**Expected:** All cells are empty again.
**Manual**

### TC-GAME-08 — Hint highlights a cell
**Preconditions:** Logged in, it's the player's turn.
**Steps:**
1. Click Get Hint.

**Expected:** Exactly one cell is highlighted as the suggested move.
**Manual**

### TC-GAME-09 — Changing difficulty mid-game (confirmed)
**Preconditions:** A game is in progress (at least one move made).
**Steps:**
1. Change the difficulty in the selector.
2. Confirm the prompt.

**Expected:** A new game starts (board cleared) and the difficulty is updated.
**Manual**

### TC-GAME-10 — Changing difficulty mid-game (cancelled)
**Preconditions:** A game is in progress (at least one move made).
**Steps:**
1. Change the difficulty in the selector.
2. Cancel the prompt.

**Expected:** The current game is kept and the difficulty stays unchanged.
**Manual**

---

## Profile

### TC-PROF-01 — New account shows zeroed stats
**Preconditions:** A freshly created account.
**Steps:**
1. Open the Profile screen.

**Expected:** The name is shown; wins, losses and draws are all 0.
**Manual**

### TC-PROF-02 — A win increments the win counter
**Preconditions:** Logged in, AI pinned.
**Steps:**
1. Win a game.
2. Open the Profile screen.

**Expected:** Wins shows 1.
**Automated:** recording.spec.ts

### TC-PROF-03 — A loss increments the loss counter
**Preconditions:** Logged in, AI pinned.
**Steps:**
1. Lose a game.
2. Open the Profile screen.

**Expected:** Losses shows 1.
**Manual**

### TC-PROF-04 — Rename the display name
**Preconditions:** Logged in.
**Steps:**
1. Open the Profile screen.
2. Change the name.
3. Save.

**Expected:** A "Saved." message appears and the greeting updates to the new name.
**Manual**

### TC-PROF-05 — Rename to a name owned by another account is rejected
**Preconditions:** Two accounts exist; logged in as one of them.
**Steps:**
1. Open the Profile screen.
2. Change the name to the other account's name.
3. Save.

**Expected:** The change is rejected with a "name already used" error.
**Manual**

### TC-PROF-06 — Delete the account
**Preconditions:** Logged in.
**Steps:**
1. Open the Profile screen.
2. Delete the account.
3. Confirm the prompt.

**Expected:** Returns to the login form; that name can no longer log in.
**Manual**

---

## History

### TC-HIST-01 — Empty state for a fresh account
**Preconditions:** A freshly created account.
**Steps:**
1. Open the History screen.

**Expected:** Shows "No games yet. Play one!".
**Manual**

### TC-HIST-02 — A finished game is recorded
**Preconditions:** Logged in, AI pinned.
**Steps:**
1. Finish a game.
2. Open the History screen.

**Expected:** A row appears with the result, the difficulty and a date.
**Automated:** recording.spec.ts

### TC-HIST-03 — Multiple games create multiple rows
**Preconditions:** Logged in, AI pinned.
**Steps:**
1. Play and finish two games.
2. Open the History screen.

**Expected:** Two rows are shown.
**Manual**

### TC-HIST-04 — Clear history
**Preconditions:** History has at least one row.
**Steps:**
1. Click Clear History.
2. Confirm the prompt.

**Expected:** Returns to the empty-state message.
**Manual**

---

## Settings & saved state

### TC-SET-01 — Default theme
**Steps:**
1. Open the app.

**Expected:** Light theme is active; the toggle button reads "Dark".
**Manual**

### TC-SET-02 — Toggle theme and persist
**Steps:**
1. Click the theme toggle.
2. Reload the page.

**Expected:** Theme switches to dark, the button reads "Light", and the choice survives the reload.
**Manual**

### TC-SET-03 — Default language
**Steps:**
1. Open the app.

**Expected:** Language is English and the layout is left-to-right.
**Manual**

### TC-SET-04 — Switch to Persian and persist
**Steps:**
1. Select Persian in the language selector.
2. Reload the page.

**Expected:** The layout becomes right-to-left, text is translated, and the choice survives the reload.
**Manual**

### TC-SET-05 — Switch back to English
**Preconditions:** Persian is currently selected.
**Steps:**
1. Select English.

**Expected:** The layout returns to left-to-right.
**Manual**

### TC-PERS-01 — Session survives a reload
**Preconditions:** Logged in.
**Steps:**
1. Reload the page.

**Expected:** Still logged in (game screen, not the login form).
**Manual**

### TC-PERS-02 — Scores survive a reload
**Preconditions:** Logged in and have won a game.
**Steps:**
1. Reload the page.
2. Open the Profile screen.

**Expected:** The win is still recorded.
**Manual**

### TC-PERS-03 — Logout clears the session
**Preconditions:** Logged in.
**Steps:**
1. Log out.
2. Reload the page.

**Expected:** The login form is shown (no active session).
**Manual**

---

## Things I'd add with more time
- Keyboard navigation / basic accessibility checks on the board.
- A "hard" difficulty game played to a draw (the best a player can get against perfect play).
- Checking the actual Persian text content, not just the RTL direction.
- Automating the most valuable manual cases above (validation messages, persistence).
