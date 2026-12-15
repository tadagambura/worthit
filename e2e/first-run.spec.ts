// Generated copy of app-portfolio/templates/e2e. Do not edit here: change it there and run scripts/sync-kit.sh.
import { expect, test, type Page } from '@playwright/test';
import app from '../app.json';

// Where each app lands, and what the welcome button opens (null: the home screen is the first action).
const APPS: Record<string, { home: string; start: string | null }> = {
  afterhours: { home: 'decks', start: null },
  braindump: { home: 'dump', start: null },
  flipped: { home: 'profit', start: '/item/new' },
  grannysvault: { home: 'lock', start: null },
  kidquest: { home: 'find', start: null },
  loopday: { home: 'today', start: null },
  reset: { home: 'home', start: null },
  shiftledger: { home: 'today', start: '/job' },
  stackup: { home: 'today', start: '/challenge/new' },
  thirsty: { home: 'garden', start: '/plant/new' },
  worthit: { home: 'ranking', start: '/person/new' },
};
const { home, start } = APPS[app.expo.slug];

const welcome = async (page: Page) => {
  await page.goto('/');
  await expect(page.getByTestId('intro')).toBeVisible();
};

test('one tap from the welcome to the first useful screen, and it never comes back', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await welcome(page);
  await page.getByTestId('intro-start').click();
  await expect(page.getByTestId('intro')).toHaveCount(0);
  if (start) await expect(page).toHaveURL(new RegExp(`${start}$`));
  else await expect(page.getByTestId(home)).toBeVisible();
  await page.goto('/');
  await expect(page.getByTestId(home)).toBeVisible();
  await expect(page.getByTestId('intro')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('looking around first goes straight to the app', async ({ page }) => {
  test.skip(!start, 'the only button already opens the home screen');
  await welcome(page);
  await page.getByTestId('intro-skip').click();
  await expect(page.getByTestId(home)).toBeVisible();
  await page.reload();
  await expect(page.getByTestId(home)).toBeVisible();
  await expect(page.getByTestId('intro')).toHaveCount(0);
});

test('leaving before finishing shows the welcome again, with no half-finished state', async ({ page }) => {
  await welcome(page);
  await page.reload();
  await expect(page.getByTestId('intro')).toBeVisible();
});

test('the welcome asks for nothing, and the keyboard goes to its button, not the app behind', async ({ page }) => {
  await welcome(page);
  await expect(page.getByTestId('intro').locator('input, textarea')).toHaveCount(0);
  await page.keyboard.press('Tab');
  await expect(page.getByTestId('intro-start')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('intro')).toHaveCount(0);
});
