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
  const movies = page.getByRole('list', { name: 'All movies' }).locator('li');
  // The browser can drop a scroll while the page starts. At the end of the
  // page a second one does nothing, so this cannot hide a list that is stuck.
  await expect(async () => {
    await page.mouse.wheel(0, 20_000);
    await expect(movies).toHaveCount(36, { timeout: 2_000 });
  }).toPass();
  await expect(page).toHaveURL(/page=2/);
  await expect(page.getByText('Showing 36 of 36 movies')).toHaveCount(0);
  await expect(page.getByRole('link', { name: /^Show more/ })).toHaveCount(0);
});

test('stays in place after a press on "Show more movies"', async ({ page }) => {
  // Without it, only the press loads more, as on every fifth page.
  await page.addInitScript(() => {
    Object.assign(window, {
      IntersectionObserver: class {
        observe() {}
        disconnect() {}
      },
    });
  });
  await page.goto('/movies');
  await page.waitForLoadState('networkidle');
  const measure = () =>
    page.evaluate(() => ({
      position: scrollY,
      height: document.documentElement.scrollHeight,
    }));
  await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
  const before = await measure();
  // A normal click would scroll to the button first.
  await page
    .getByRole('link', { name: 'Show more movies' })
    .dispatchEvent('click');
  await expect
    .poll(async () => (await measure()).height)
    .toBeGreaterThan(before.height + 100);
  expect((await measure()).position).toBeLessThanOrEqual(before.position + 5);
});

test('opens a later page alone, and adds the page before it in place', async ({
  page,
}) => {
  await page.goto('/movies?sort=title&page=2');
  const movies = page
    .getByRole('list', { name: 'All movies' })
    .locator(':scope > li');
  await expect(movies).toHaveCount(12);
  await expect(page.getByText('Showing movies 25 to 36 of 36')).toBeVisible();
  await page.waitForLoadState('networkidle');

  const first = movies.first();
  const title = await first.getByRole('link').first().textContent();
  const kept = movies.filter({ hasText: title ?? '' });
  const before = await kept.boundingBox();
  await page.getByRole('link', { name: 'Show previous movies' }).click();
  await expect(movies).toHaveCount(36);
  const after = await kept.boundingBox();
  expect(Math.abs((after?.y ?? 0) - (before?.y ?? 0))).toBeLessThan(3);
  expect(Math.abs((after?.x ?? 0) - (before?.x ?? 0))).toBeLessThan(3);
  await expect(page).toHaveURL(/page=1/);

  // A new list leaves nothing from the old one.
  await page
    .getByRole('link', { name: 'Thriller', exact: true })
    .last()
    .click();
  await expect(page).toHaveURL('/movies?genre=thriller');
  const list = page.getByRole('list', { name: /Thriller/ });
  await expect(list).toBeVisible();
  expect(await list.locator(':scope > li').count()).toBeLessThan(24);
});

test('a page that is too high opens the last one', async ({ page }) => {
  await page.goto('/movies?page=999');
  await expect(page).toHaveURL(/page=2/);
  await expect(page.getByText('Showing movies 25 to 36 of 36')).toBeVisible();
});

test('the next and previous pages open without JavaScript', async ({
  browser,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('/movies');
  await page.getByRole('link', { name: 'Show more movies' }).click();
  await expect(page).toHaveURL(/page=2/);
  await page.getByRole('link', { name: 'Show previous movies' }).click();
  await expect(page).toHaveURL(/page=1/);
  await context.close();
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

test('gives every public page a title, a description, and a preview', async ({
  page,
  request,
}) => {
  const titles = new Set<string>();
  for (const path of ['/', '/movies', '/movies/charade', '/reel', '/credits']) {
    await page.goto(path);
    titles.add(await page.title());
    const description = page.locator('meta[name=description]');
    await expect(description).toHaveAttribute('content', /\w{3}/);
    const image = await page
      .locator('meta[property="og:image"]')
      .getAttribute('content');
    expect((await request.get(image ?? '')).ok(), path).toBe(true);
    await expect(page.locator('meta[name=robots]')).toHaveCount(0);
  }
  expect(titles.size).toBe(5);
});

test('shows the shape of a page that loads slowly', async ({ page }) => {
  await page.goto('/reel');
  await page.waitForLoadState('networkidle');
  let finish = () => {};
  const wait = new Promise<void>((resolve) => {
    finish = resolve;
  });
  await page.route('**/credits.data*', async (route) => {
    await wait;
    await route.continue();
  });
  await page.getByRole('link', { name: 'Image credits' }).click();
  await expect(page.getByRole('status').getByText('Loading')).toBeAttached();
  await expect(page.getByRole('heading', { level: 1 })).toHaveCount(0);
  finish();
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.getByText('Loading', { exact: true })).toHaveCount(0);
});

test('tells search engines what to show', async ({ request }) => {
  const robots = await (await request.get('/robots.txt')).text();
  const sitemap = robots.match(/Sitemap: (\S+)/)?.[1] ?? '';
  expect(await (await request.get(sitemap)).text()).toContain(
    '/movies/charade</loc>',
  );
  for (const path of ['/admin', '/sign-in', '/lists'])
    expect(await (await request.get(path)).text(), path).toContain('noindex');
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
