import { expect, test } from '@playwright/test';

test('every page works under the security policy', async ({ page }) => {
  const problems: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error') problems.push(message.text());
  });
  page.on('pageerror', (error) => problems.push(error.message));
  for (const path of ['/', '/movies', '/movies/vertigo', '/reel', '/sign-in'])
    await page.goto(path, { waitUntil: 'networkidle' });
  expect(problems).toEqual([]);
});

test('an injected script does not run', async ({ page }) => {
  await page.goto('/');
  const ran = await page.evaluate(async () => {
    const script = document.createElement('script');
    script.textContent = 'window.name = "injected"';
    document.body.append(script);
    return window.name === 'injected';
  });
  expect(ran).toBe(false);
});

test('answers with security headers', async ({ request }) => {
  const first = (await request.get('/')).headers();
  const second = (await request.get('/')).headers();
  expect(first).toMatchObject({
    'x-content-type-options': 'nosniff',
    'x-frame-options': 'DENY',
    'cache-control': 'private, no-cache',
  });
  expect(first['x-powered-by']).toBeUndefined();
  // A nonce that repeats would protect nothing.
  expect(first['content-security-policy']).not.toBe(
    second['content-security-policy'],
  );
});

test('refuses forms from other sites', async ({ request }) => {
  const response = await request.post('/lists', {
    headers: { origin: 'https://other.example' },
    form: { slug: 'charade', list: 'WATCHED' },
  });
  expect(response.status()).toBe(400);
});

test('refuses large forms before it reads them', async ({ request }) => {
  const post = (path: string, size: number) =>
    request.post(path, { data: Buffer.alloc(size), timeout: 5_000 });
  expect((await post('/sign-in', 100_000)).status()).toBe(413);
  expect((await post('/admin/movies/new', 3_000_000)).status()).toBe(413);
  expect((await post('/administrator', 100_000)).status()).toBe(413);
});

test('keeps private data out of caches', async ({ request }) => {
  const headersOf = async (path: string) =>
    (await request.get(path)).headers()['cache-control'];
  expect(await headersOf('/lists.data')).toBe('private, no-cache');
  expect(await headersOf('/suggestions.data?q=a')).toBe('private, max-age=60');
});
