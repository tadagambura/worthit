// Generated copy of app-portfolio/templates/e2e. Do not edit here: change it there and run scripts/sync-kit.sh.
// The free-to-paid journey against the kit's built-in test store (never a real charge).
import { expect, test, type Page } from '@playwright/test';
import app from '../app.json';

async function settings(page: Page) {
  await page.addInitScript((slug) => {
    if (!localStorage.getItem(`${slug}.prefs`)) localStorage.setItem(`${slug}.prefs`, JSON.stringify({ state: { onboarded: true }, version: 1 }));
  }, app.expo.slug);
  await openSettings(page);
}
async function openSettings(page: Page) {
  await page.goto('/settings');
  const unlock = page.getByTestId('unlock'); // Granny's Vault locks every screen
  await expect(page.getByTestId('settings').or(unlock)).toBeVisible();
  if (await unlock.isVisible()) await unlock.click();
  await expect(page.getByTestId('settings')).toBeVisible();
}
const premium = (page: Page) => page.getByTestId('settings-premium');
const next = (page: Page, what: string) => page.getByRole('checkbox', { name: what }).click();

test('cancelled, offline and pending payments charge nothing and unlock nothing; then a purchase works', async ({ page }) => {
  await settings(page);
  for (const what of ['Next: cancelled', 'Next: offline', 'Next: pending']) {
    await next(page, what);
    await premium(page).click();
    await page.getByTestId('paywall-buy').click();
    if (what === 'Next: offline') await expect(page.getByTestId('paywall-error')).toContainText("haven't been charged");
    else if (what === 'Next: pending') await expect(page.getByText(/waiting for approval/).first()).toBeVisible();
    else await expect(page.getByText(/nothing was charged/)).toBeVisible();
    await expect(page.getByTestId('paywall-success')).toHaveCount(0);
    await page.getByTestId('sheet-close').click();
    await expect(premium(page)).not.toContainText('Premium is on');
  }
  await premium(page).click();
  await page.getByTestId('paywall-buy').click();
  await expect(page.getByTestId('paywall-success')).toBeVisible();
  await page.getByTestId('paywall-done').click();
  await expect(premium(page)).toContainText('Premium is on');
  // Coming back after paying
  await openSettings(page);
  await expect(premium(page)).toContainText('Premium is on');
  // Already bought: it can't be bought twice
  await premium(page).click();
  await expect(page.getByText(/You already have .* Premium/)).toBeVisible();
  await expect(page.getByTestId('paywall-buy')).toHaveCount(0);
});

test('a failed renewal and a cancelled plan keep access until it ends; after that the free app still works', async ({ page }) => {
  await settings(page);
  await premium(page).click();
  await page.getByTestId('paywall-buy').click();
  await page.getByTestId('paywall-done').click();
  await next(page, 'Billing issue');
  await expect(page.getByText(/last payment didn't go through/).first()).toBeVisible();
  await expect(premium(page)).toContainText('Premium is on');
  await next(page, 'Cancel renewals');
  await expect(premium(page)).toContainText('Premium is on');
  await next(page, 'Expire subs');
  await expect(premium(page)).toContainText('Your subscription ended');
  await page.getByTestId('settings-restore').click();
  await expect(page.getByText(/No active purchases found/)).toBeVisible();
  await page.goto('/');
  await expect(page.getByTestId('intro')).toHaveCount(0);
});
