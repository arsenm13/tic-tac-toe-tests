import { Page, Locator, expect } from '@playwright/test';

export type Difficulty = 'easy' | 'medium' | 'hard';
export type CellState = 'empty' | 'x' | 'o';

/**
 * Page Object for the Tic-Tac-Toe SUT.
 *
 * All element access goes through stable `data-testid` attributes that the app
 * renders. Helper methods encapsulate the multi-step flows (register, login,
 * play a move, etc.) so the specs stay readable.
 */
export class AppPage {
  constructor(public readonly page: Page) {}

  // ---- low-level helpers -------------------------------------------------
  byId(testId: string): Locator {
    return this.page.getByTestId(testId);
  }

  async goto(): Promise<void> {
    await this.page.goto('/');
  }

  /**
   * Force the computer's "easy" move-picker to be deterministic.
   * The app chooses a random empty cell via Math.random(); pinning it to 0
   * makes the computer always take the FIRST empty cell (lowest index).
   * MUST be called before goto() because it uses addInitScript.
   */
  async forceDeterministicAI(): Promise<void> {
    await this.page.addInitScript(() => {
      // @ts-ignore - override in page context
      Math.random = () => 0;
    });
  }

  /** Seed localStorage before the app boots (used for fast setup). */
  async seedStorage(entries: Record<string, string>): Promise<void> {
    await this.page.addInitScript((data) => {
      for (const [k, v] of Object.entries(data)) {
        window.localStorage.setItem(k, v as string);
      }
    }, entries);
  }

  // ---- header / settings -------------------------------------------------
  get title(): Locator { return this.byId('title'); }
  get subtitle(): Locator { return this.byId('subtitle'); }
  get languageSelect(): Locator { return this.byId('select-language'); }
  get themeButton(): Locator { return this.byId('btn-theme'); }

  htmlAttr(name: string): Promise<string | null> {
    return this.page.locator('html').getAttribute(name);
  }

  async setLanguage(value: 'en' | 'fa'): Promise<void> {
    await this.languageSelect.selectOption(value);
  }

  async toggleTheme(): Promise<void> {
    await this.themeButton.click();
  }

  // ---- auth --------------------------------------------------------------
  get authForm(): Locator { return this.byId('auth-form'); }
  get authTitle(): Locator { return this.byId('auth-title'); }
  get authSubtitle(): Locator { return this.byId('auth-subtitle'); }
  get authError(): Locator { return this.byId('auth-error'); }
  get nameInput(): Locator { return this.byId('input-name'); }
  get registerButton(): Locator { return this.byId('btn-register'); }
  get loginButton(): Locator { return this.byId('btn-login'); }
  get switchModeButton(): Locator { return this.byId('btn-switch-mode'); }

  /** Register from the default (Create Account) screen. */
  async register(name: string): Promise<void> {
    await expect(this.authForm).toBeVisible();
    await this.nameInput.fill(name);
    await this.registerButton.click();
  }

  /** Switch to login mode and log in with an existing name. */
  async login(name: string): Promise<void> {
    await expect(this.authForm).toBeVisible();
    // Default mode is "register"; switch to login first.
    if (await this.loginButton.count() === 0) {
      await this.switchModeButton.click();
    }
    await this.nameInput.fill(name);
    await this.loginButton.click();
  }

  /** Register a brand new user and wait until the play view is shown. */
  async registerAndStart(name: string): Promise<void> {
    await this.register(name);
    await expect(this.playView).toBeVisible();
  }

  // ---- nav ---------------------------------------------------------------
  get nav(): Locator { return this.byId('nav'); }
  get helloUser(): Locator { return this.byId('hello-user'); }
  get logoutButton(): Locator { return this.byId('btn-logout'); }
  get navPlay(): Locator { return this.byId('nav-play'); }
  get navProfile(): Locator { return this.byId('nav-profile'); }
  get navHistory(): Locator { return this.byId('nav-history'); }

  async gotoProfile(): Promise<void> {
    await this.navProfile.click();
    await expect(this.profileView).toBeVisible();
  }

  async gotoHistory(): Promise<void> {
    await this.navHistory.click();
    await expect(this.historyView).toBeVisible();
  }

  async gotoPlay(): Promise<void> {
    await this.navPlay.click();
    await expect(this.playView).toBeVisible();
  }

  async logout(): Promise<void> {
    await this.logoutButton.click();
  }

  // ---- views (added: profile/history were referenced but not defined) ----
  get profileView(): Locator { return this.byId('view-profile'); }
  get historyView(): Locator { return this.byId('view-history'); }

  // ---- play view ---------------------------------------------------------
  get playView(): Locator { return this.byId('view-play'); }
  get board(): Locator { return this.byId('board'); }
  get status(): Locator { return this.byId('status'); }
  get difficultySelect(): Locator { return this.byId('select-difficulty'); }
  get newGameButton(): Locator { return this.byId('btn-new'); }
  get hintButton(): Locator { return this.byId('btn-hint'); }
  get resetButton(): Locator { return this.byId('btn-reset'); }

  cell(index: number): Locator { return this.byId(`cell-${index}`); }

  cellState(index: number): Promise<string | null> {
    return this.cell(index).getAttribute('data-state');
  }

  async setDifficulty(level: Difficulty): Promise<void> {
    await this.difficultySelect.selectOption(level);
  }

  /** Click a player cell and wait for the computer to finish responding. */
  async playMove(index: number): Promise<void> {
    await this.cell(index).click();
    // The board is disabled (busy) while the computer "thinks" (~450ms).
    // Wait until the board is interactive again OR the game is over.
    await this.page.waitForTimeout(50);
    await this.waitUntilIdle();
  }

  /** Click a cell without waiting (used for the final winning move). */
  async clickCell(index: number): Promise<void> {
    await this.cell(index).click();
  }

  /** Wait until the board is no longer "busy" (computer finished / game over). */
  async waitUntilIdle(): Promise<void> {
    await expect
      .poll(async () => {
        const ds = await this.status.getAttribute('data-status');
        // "computer-thinking" means still busy
        return ds !== 'computer-thinking';
      }, { timeout: 5_000 })
      .toBe(true);
  }
}
