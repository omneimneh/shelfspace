/** Plain lowercase words, so a search ignores accents, case, and punctuation. */
export function toWords(text: string) {
  return text
    .normalize('NFD')
    .replace(/[\p{M}']/gu, '')
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean);
}

export function toSearchText(parts: string[]) {
  return toWords(parts.join(' ')).join(' ');
}
