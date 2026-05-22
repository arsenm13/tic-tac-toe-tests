import { test as base, expect } from '@playwright/test';
import { AppPage } from './pages/AppPage';

type Fixtures = {
  app: AppPage;
  deterministicApp: AppPage;
};

export const test = base.extend<Fixtures>({
  app: async ({ page }, use) => {
    const app = new AppPage(page);
    await app.goto();
    await use(app);
  },

  deterministicApp: async ({ page }, use) => {
    const app = new AppPage(page);
    await app.forceDeterministicAI();
    await app.goto();
    await use(app);
  },
});

export { expect };
