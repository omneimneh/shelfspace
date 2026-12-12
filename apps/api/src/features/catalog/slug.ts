import { toWords } from './search-text.ts';

/** The name of a genre, service, or decade in an address. */
export function toSlug(name: string) {
  return toWords(name).join('-');
}
