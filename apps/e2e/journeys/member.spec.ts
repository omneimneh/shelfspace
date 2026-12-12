import { expect, test } from '@playwright/test';
import { PASSWORD, signIn } from './people.ts';

const EMAILS = 'http://127.0.0.1:4299/emails';

test('joins, confirms the email, and keeps a watchlist', async ({
  page,
  request,
}) => {
  const email = 'nia@example.com';
  await page.goto('/movies/charade');
  await page.getByRole('link', { name: 'Watchlist' }).click();
  await page.getByRole('link', { name: 'Create' }).first().click();
  await page.getByLabel('Name').fill('Nia');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password').fill(PASSWORD);
  await page.getByRole('button', { name: 'Create' }).click();
  await expect(page.getByRole('main')).toContainText(/email/i);

  const emails: { to: string; text: string }[] = await (
    await request.get(EMAILS)
  ).json();
  const text = emails.find(({ to }) => to === email)?.text ?? '';
  await page.goto(text.match(/http\S+/)?.[0] ?? '');
  await page.getByRole('button', { name: 'Confirm my email' }).click();
  await page.waitForURL(/sign-in/);

  await signIn(page, email);
  await page.goto('/movies/charade');
  const watchlist = page.getByRole('button', { name: 'Watchlist' });
  await watchlist.click();
  await expect(watchlist).toHaveAttribute('aria-pressed', 'true');
  await page.waitForLoadState('networkidle');

  await page.getByRole('link', { name: 'My lists' }).first().click();
  await page.getByRole('button', { name: 'Mark watched: Charade' }).click();
  await expect(page.getByText('Nothing is waiting for you yet.')).toBeVisible();
  await page.getByRole('link', { name: 'Watched' }).click();
  await expect(page.getByRole('link', { name: 'Charade' })).toBeVisible();
});

test('cannot open admin', async ({ page }) => {
  await signIn(page, 'mia@example.com');
  await expect(page.getByRole('link', { name: 'Admin' })).toHaveCount(0);
  const response = await page.goto('/admin');
  expect(response?.status()).toBe(403);
});
