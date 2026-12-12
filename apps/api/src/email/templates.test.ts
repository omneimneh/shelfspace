import { expect, test } from 'vitest';
import { template } from './templates.ts';

const confirm = template('confirm-email');

test('fills in the link everywhere', () => {
  const { html, text } = confirm({ link: 'https://site.test/a?token=b' });
  expect(html).toContain('href="https://site.test/a?token=b"');
  expect(text).toContain('https://site.test/a?token=b');
  expect(html + text).not.toContain('{{');
});

test('a value cannot add markup', () => {
  const { html } = confirm({ link: '"><script>alert(1)</script>' });
  expect(html).not.toContain('<script>');
  expect(html).toContain('&#34;&#62;&#60;script&#62;');
});

test('refuses to send an email with a gap', () => {
  expect(() => confirm({})).toThrow('The email needs "link".');
});
