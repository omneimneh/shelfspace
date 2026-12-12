/** Reads the id from an IMDb link, or from the id itself. */
export const readImdbId = (text: string) =>
  /^(?:https:\/\/(?:www\.|m\.)?imdb\.com\/(?:\w+\/)?title\/)?(tt\d{7,10})(?:[/?#].*)?$/.exec(
    text.trim(),
  )?.[1] ?? null;

/** Reads the video id from a YouTube link, or from the id itself. */
export const readTrailerId = (text: string) =>
  /^(?:https:\/\/(?:(?:www\.|m\.)?youtube\.com\/(?:watch\?(?:[^#]*&)?v=|embed\/|shorts\/)|youtu\.be\/))?([\w-]{11})(?:[&?#/].*)?$/.exec(
    text.trim(),
  )?.[1] ?? null;

/** Other kinds of links, such as `javascript:`, could run code on a page. */
export function readWebLink(text: string) {
  const url = URL.parse(text.trim());
  return url?.protocol === 'https:' || url?.protocol === 'http:'
    ? url.href
    : null;
}
