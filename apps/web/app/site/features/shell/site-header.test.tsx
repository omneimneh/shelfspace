import { renderToStaticMarkup } from 'react-dom/server';
import { createRoutesStub } from 'react-router';
import { expect, test } from 'vitest';
import type { Viewer } from '../account/viewer.ts';
import { SiteHeader } from './site-header.tsx';

function render(viewer: Viewer | null) {
  const Page = createRoutesStub([
    { path: '/', Component: () => <SiteHeader viewer={viewer} /> },
  ]);
  return renderToStaticMarkup(<Page />);
}

test('guests see a sign-in link and no admin link', () => {
  const html = render(null);
  expect(html).toContain('Sign in');
  expect(html).not.toContain('/admin');
});

test('members without access see no admin link', () => {
  const html = render({ name: 'Mia', canOpenAdmin: false });
  expect(html).toContain('Mia');
  expect(html).not.toContain('/admin');
  expect(html).not.toContain('Sign in');
});

test('people with access see the admin link', () => {
  expect(render({ name: 'Ada', canOpenAdmin: true })).toContain(
    'href="/admin"',
  );
});
