const NAME = 'cookie_choices';
const SIX_MONTHS = 60 * 60 * 24 * 182;

export type CookieChoices = { trailers: boolean };

/** Anything except a clear yes counts as no. */
export function readChoices(cookieHeader: string | null): CookieChoices {
  const cookies = (cookieHeader ?? '').split(';').map((part) => part.trim());
  return { trailers: cookies.includes(`${NAME}=trailers`) };
}

export function writeChoices(choices: CookieChoices, secure: boolean) {
  const value = choices.trailers ? 'trailers' : 'none';
  return `${NAME}=${value}; Path=/; Max-Age=${SIX_MONTHS}; SameSite=Lax${secure ? '; Secure' : ''}`;
}
