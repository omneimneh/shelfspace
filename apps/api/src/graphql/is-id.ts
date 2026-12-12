/** Postgres fails on an id that is not a UUID, so such ids match nothing. */
export const isId = (text: string) =>
  /^[\da-f]{8}(-[\da-f]{4}){3}-[\da-f]{12}$/.test(text);
