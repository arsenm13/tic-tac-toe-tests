import { test, expect } from './fixtures';

test.describe('Result recording (critical)', () => {
  test('winning a game increments the win counter on the profile', async ({ deterministicApp: app }) => {
    await app.registerAndStart('Winner');
    await app.playMove(0);
    await app.playMove(3);
    await app.clickCell(6);
    await app.waitUntilIdle();
    await expect(app.status).toContainText('You win!');

    await app.gotoProfile();
    await expect(app.byId('profile-wins')).toContainText('1');
  });

  test('a finished game is recorded in history with its result', async ({ deterministicApp: app }) => {
    await app.registerAndStart('Recorder');
    await app.playMove(0);
    await app.playMove(3);
    await app.clickCell(6);
    await app.waitUntilIdle();
    await expect(app.status).toContainText('You win!');

    await app.gotoHistory();
    await expect(app.byId('history-table')).toBeVisible();
    await expect(app.byId('history-row-0')).toBeVisible();
    await expect(app.byId('history-result-0')).toContainText('Win');
  });
});
