import { test, expect } from './fixtures';

test.describe('Authentication (critical)', () => {
  test('registering a new account lands the user in the play view', async ({ app }) => {
    await app.register('Sara');
    await expect(app.playView).toBeVisible();
    await expect(app.helloUser).toContainText('Sara');
  });

  test('logging in with an existing account works', async ({ app }) => {
    await app.registerAndStart('Mina');
    await app.logout();
    await expect(app.authForm).toBeVisible();

    await app.login('Mina');
    await expect(app.playView).toBeVisible();
    await expect(app.helloUser).toContainText('Mina');
  });

  test('logging in with an unknown account is rejected', async ({ app }) => {
    await app.login('GhostUser');
    await expect(app.authError).toContainText('No account with this name');
    await expect(app.playView).toHaveCount(0);
  });
});
