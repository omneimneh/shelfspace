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

  // The site answers before the email leaves.
  let link = '';
  await expect
    .poll(async () => {
      const emails: { to: string; text: string }[] = await (
        await request.get(EMAILS)
      ).json();
      const text = emails.find(({ to }) => to === email)?.text ?? '';
      link = text.match(/http\S+/)?.[0] ?? '';
      return link;
    })
    .not.toBe('');
  await page.goto(link);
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

test('makes a list, fills it, and deletes it', async ({ page }) => {
  await signIn(page, 'mia@example.com');
  await page.goto('/movies/charade');
  await page.waitForLoadState('networkidle');
  await page.getByRole('button', { name: 'Add to a list' }).click();
  await page.getByLabel('New list').fill('Rainy Sundays');
  await page.getByRole('button', { name: 'Create' }).click();
  await expect(page.getByLabel('Rainy Sundays')).toBeChecked();
  await page.getByRole('button', { name: 'Close' }).click();

  await page.goto('/lists');
  await page.getByRole('link', { name: /Rainy Sundays/ }).click();
  await expect(page.getByRole('link', { name: 'Charade' })).toBeVisible();
  await page.waitForLoadState('networkidle');
  await page
    .getByRole('button', { name: 'Remove Charade from Rainy Sundays' })
    .click();
  await expect(page.getByText('This list is empty.')).toBeVisible();

  await page.getByRole('button', { name: 'Rename' }).click();
  await page.getByRole('textbox', { name: 'Name' }).fill('Sunny Mondays');
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Sunny Mondays',
  );
  await page.getByRole('button', { name: 'Delete list' }).click();
  await page.getByRole('button', { name: 'Delete', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Watchlist');
  await expect(page.getByText('Sunny Mondays')).toHaveCount(0);
});

test('opens a new list, and closes the dialog', async ({ page }) => {
  await signIn(page, 'mia@example.com');
  await page.goto('/lists');
  await page.waitForLoadState('networkidle');
  await page.getByRole('button', { name: 'New list' }).click();
  const dialog = page.getByRole('dialog', { name: 'New list' });
  const create = dialog.getByRole('button', { name: 'Create list' });
  await create.click();
  await expect(dialog.getByLabel('Name')).toHaveAttribute(
    'aria-invalid',
    'true',
  );

  await dialog.getByLabel('Name').fill('Night Trains');
  await create.click();
  await expect(dialog).toBeHidden();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Night Trains',
  );

  await page.getByRole('button', { name: 'New list' }).click();
  await expect(dialog.getByLabel('Name')).toHaveValue('');
  await expect(dialog.getByLabel('Name')).not.toHaveAttribute(
    'aria-invalid',
    'true',
  );
  // Twice the same problem must keep it open.
  await create.click();
  await expect(dialog.getByText('Enter a name for the list.')).toBeVisible();
  await create.click();
  await expect(create).toBeEnabled();
  await expect(dialog).toBeVisible();
  await dialog.getByRole('button', { name: 'Close' }).click();

  await page.getByRole('button', { name: 'Delete list' }).click();
  await page.getByRole('button', { name: 'Delete', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Watchlist');
});

test('removes a movie from a long list that is open at page 2', async ({
  page,
}) => {
  await signIn(page, 'mia@example.com');
  await page.goto('/movies');
  const links = page
    .getByRole('list', { name: 'All movies' })
    .locator('a[href^="/movies/"]');
  await page.getByRole('link', { name: 'Show more movies' }).click();
  await expect(links).toHaveCount(36);
  const addresses = await links.evaluateAll((all) =>
    all.map((link) => link.getAttribute('href') ?? ''),
  );
  for (const address of addresses.slice(0, 30))
    await page.request.post('/lists', {
      form: { slug: address.replace('/movies/', ''), list: 'WATCHED' },
      headers: { origin: new URL(page.url()).origin },
    });

  await page.goto('/lists?show=watched&page=2');
  const tickets = page
    .getByRole('list', { name: 'Watched' })
    .locator(':scope > li');
  await expect(tickets).toHaveCount(6);
  await page.waitForLoadState('networkidle');
  await page.getByRole('link', { name: 'Show previous movies' }).click();
  await expect(tickets).toHaveCount(30);
  await tickets
    .nth(2)
    .getByRole('button', { name: /^Remove/ })
    .click();
  await expect(tickets).toHaveCount(29);
  const summary = page.getByText('29 movies', { exact: true });
  await expect(summary).toBeFocused();
});

test('cannot open admin', async ({ page }) => {
  await signIn(page, 'mia@example.com');
  await expect(page.getByRole('link', { name: 'Admin' })).toHaveCount(0);
  const response = await page.goto('/admin');
  expect(response?.status()).toBe(403);
});
