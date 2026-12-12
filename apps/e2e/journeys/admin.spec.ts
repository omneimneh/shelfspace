import { fileURLToPath } from 'node:url';
import { expect, test } from '@playwright/test';
import { signIn } from './people.ts';

const poster = fileURLToPath(
  new URL('../../web/public/sample/posters/charade.webp', import.meta.url),
);

test('adds, publishes, changes, and deletes a movie', async ({
  page,
  browser,
}) => {
  await signIn(page, 'ada@example.com');
  await page.goto('/admin/movies/new');
  await page.getByLabel('Title', { exact: true }).fill('The Night Train');
  await page.getByLabel('Year').fill('1961');
  await page.getByRole('combobox', { name: 'Genre' }).click();
  await page.getByRole('option', { name: 'Thriller' }).click();
  await page.getByRole('button', { name: /^People/ }).click();
  await page.getByLabel('Directors').fill('Jo Writer');
  await page.getByRole('button', { name: 'Save draft' }).click();
  await expect(page.getByText('Visitors cannot see this draft.')).toBeVisible();
  const address = page.url();

  const visitor = await browser.newPage();
  const movie = '/movies/the-night-train';
  expect((await visitor.goto(movie))?.status()).toBe(404);

  await page.getByLabel('Synopsis').fill('A conductor finds a stranger.');
  await page.locator('input[type=file]').setInputFiles(poster);
  await page.getByRole('combobox', { name: 'License' }).click();
  await page
    .getByRole('option', { name: /public domain/i })
    .first()
    .click();
  await page.getByLabel('Name of the image').fill('Night train poster');
  await page
    .getByLabel('Link to the source')
    .fill('https://commons.wikimedia.org/wiki/File:Example.jpg');
  await page.getByRole('button', { name: 'Save and publish' }).click();
  await expect(page.getByText('This movie is live.')).toBeVisible();

  expect((await visitor.goto(movie))?.status()).toBe(200);
  await expect(
    visitor.getByText('A conductor finds a stranger.'),
  ).toBeVisible();

  await page.goto(address);
  // A wrong value opens its closed section, so the browser can point at it.
  await page.getByRole('button', { name: /^Details/ }).click();
  await page.getByLabel('Length in minutes').fill('0');
  await page.getByRole('button', { name: /^Details/ }).click();
  await page.getByRole('button', { name: 'Save changes' }).click();
  await expect(page.getByLabel('Length in minutes')).toBeFocused();
  await page.getByLabel('Length in minutes').fill('90');

  await page.getByLabel('Synopsis').fill('A conductor hides a stranger.');
  await page.getByRole('button', { name: 'Save changes' }).click();
  await expect(page.getByText('Saved The Night Train.')).toBeVisible();
  await visitor.reload();
  await expect(
    visitor.getByText('A conductor hides a stranger.'),
  ).toBeVisible();

  await page.getByRole('button', { name: 'Delete movie' }).click();
  await page.getByRole('button', { name: 'Delete for good' }).click();
  await page.waitForURL(/\/admin\/movies(\?|$)/);
  expect((await visitor.goto(movie))?.status()).toBe(404);
});
