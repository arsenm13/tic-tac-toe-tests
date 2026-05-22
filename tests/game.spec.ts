import { test, expect } from './fixtures';


test.describe('Gameplay (critical)', () => {
  test.beforeEach(async ({ deterministicApp: app }) => {
    await app.registerAndStart('Player');
    await expect(app.difficultySelect).toHaveValue('easy');
  });

  test('player can win by completing a line', async ({ deterministicApp: app }) => {
    await app.playMove(0); // computer -> 1
    await app.playMove(3); // computer -> 2
    await app.clickCell(6); // X completes 0,3,6 before computer moves
    await app.waitUntilIdle();

    await expect(app.status).toContainText('You win!');
    for (const i of [0, 3, 6]) await expect(app.cell(i)).toHaveAttribute('data-state', 'x');
  });

  test('player can lose when the computer completes a line', async ({ deterministicApp: app }) => {
    await app.playMove(4); // computer -> 0
    await app.playMove(8); // computer -> 1
    await app.playMove(7); // computer -> 2 and wins the top row

    await expect(app.status).toContainText('Computer wins.');
    for (const i of [0, 1, 2]) await expect(app.cell(i)).toHaveAttribute('data-state', 'o');
  });

  test('a full board with no winner is a draw', async ({ deterministicApp: app }) => {
    await app.playMove(1); // computer -> 0
    await app.playMove(3); // computer -> 2
    await app.playMove(4); // computer -> 5
    await app.playMove(6); // computer -> 7
    await app.clickCell(8); // X fills the last cell -> draw
    await app.waitUntilIdle();

    await expect(app.status).toContainText('Draw');
    for (let i = 0; i < 9; i++) {
      await expect(app.cell(i)).not.toHaveAttribute('data-state', 'empty');
    }
  });

  test('the computer responds with a move after the player', async ({ deterministicApp: app }) => {
    await app.playMove(4);
    await expect(app.cell(0)).toHaveAttribute('data-state', 'o');
    await expect(app.cell(4)).toHaveAttribute('data-state', 'x');
  });
});
