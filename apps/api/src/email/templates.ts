import { readFileSync } from 'node:fs';

const read = (file: string) =>
  readFileSync(new URL(`./templates/${file}`, import.meta.url), 'utf8');

/** Fills in an email from `packages/emails`. Values are safe to come from outside. */
export function template(name: string) {
  const html = read(`${name}.html`);
  const text = read(`${name}.txt`);
  return (values: Record<string, string>) => ({
    html: fill(html, values, escapeHtml),
    text: fill(text, values, (value) => value),
  });
}

function fill(
  content: string,
  values: Record<string, string>,
  encode: (value: string) => string,
) {
  return content.replace(/\{\{(\w+)\}\}/g, (_match, name: string) => {
    const value = values[name];
    if (value === undefined) throw new Error(`The email needs "${name}".`);
    return encode(value);
  });
}

const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, (character) => `&#${character.charCodeAt(0)};`);
