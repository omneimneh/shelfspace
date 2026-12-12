import { expect, test } from '@playwright/test';

test('finds a movie with filters and search', async ({ page }) => {
  await page.goto('/movies?genre=thriller&decade=1950s');
  await expect(page.getByText('2 movies', { exact: true })).toBeVisible();

  await page.goto('/movies?q=hepburn');
  await page.getByRole('link', { name: 'Charade' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Charade');
  await expect(page).toHaveTitle(/Charade \(1963\)/);
});

test('loads more movies while scrolling', async ({ page }) => {
  await page.goto('/movies');
  await expect(page.getByText('Showing 24 of 36 movies')).toBeVisible();
  await page.mouse.wheel(0, 20_000);
  await expect(
    page.getByRole('list', { name: 'All movies' }).locator('li'),
  ).toHaveCount(36);
  await expect(page).toHaveURL(/page=2/);
});

test('turns the reel by keyboard and opens the movie', async ({ page }) => {
  await page.goto('/reel');
  const title = page.getByRole('heading', { level: 1 });
  const first = (await title.textContent()) ?? '';
  await page.getByRole('button', { name: 'Next' }).focus();
  await page.keyboard.press('Enter');
  await expect(title).not.toHaveText(first);
  const picked = (await title.textContent()) ?? '';
  await page.getByRole('link', { name: 'Open movie' }).click();
  await expect(page).toHaveURL(/\/movies\//);
  await expect(title).toHaveText(picked, { ignoreCase: true });
});

test('answers with a real 404', async ({ page }) => {
  const response = await page.goto('/movies/no-such-movie');
  expect(response?.status()).toBe(404);
  await expect(page.getByRole('heading', { name: 'Lost reel' })).toBeVisible();
});

test('no public page scrolls sideways', async ({ page }) => {
  for (const path of ['/', '/movies', '/movies/charade', '/reel', '/credits']) {
    await page.goto(path);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - innerWidth,
    );
    expect(overflow, path).toBeLessThanOrEqual(0);
  }
});
