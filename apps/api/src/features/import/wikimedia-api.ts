import { badInput } from '../../graphql/bad-input.ts';

const LONGEST_WAIT = 8000;
const LONGEST_PAUSE = 5000;
/** They allow 200 requests in a minute, so we stay a little below that. */
const SHORTEST_GAP = 350;
/** The most ids or files that one request may name. */
const BATCH = 50;

type Host = 'www.wikidata.org' | 'commons.wikimedia.org';
export type WikimediaApi = ReturnType<typeof createWikimediaApi>;

/**
 * Asks Wikidata or Wikimedia Commons. Their rules ask every program to name
 * itself with a web address, to send few requests, and to wait when they say so.
 * See https://www.mediawiki.org/wiki/Wikimedia_APIs/Rate_limits.
 */
export function createWikimediaApi(agent: string, gap = SHORTEST_GAP) {
  const headers = { 'user-agent': agent };
  let last: Promise<unknown> = Promise.resolve();

  async function send(url: string, mayRetry = true): Promise<Response> {
    const signal = AbortSignal.timeout(LONGEST_WAIT);
    const response = await fetch(url, { headers, signal });
    const isBusy = response.status === 429 || response.status === 503;
    if (!isBusy || !mayRetry) return response;
    const pause = Number(response.headers.get('retry-after') ?? 1) * 1000;
    if (!(pause <= LONGEST_PAUSE)) return response;
    await new Promise((resolve) => setTimeout(resolve, pause));
    return send(url, false);
  }

  /** Waits for the request before it, whoever sent that one. */
  async function get(url: string) {
    const turn = last.then(() => send(url));
    last = turn
      .catch(() => undefined)
      .then(() => new Promise((resolve) => setTimeout(resolve, gap)));
    const response = await turn;
    if (response.status === 404) return null;
    if (response.status === 429)
      throw badInput('Wikidata asks us to slow down. Try again in a minute.');
    if (!response.ok) throw new Error(`Wikimedia answered ${response.status}.`);
    return response;
  }

  return {
    get,
    async ask<Answer>(host: Host, query: Record<string, string>) {
      const settings = { format: 'json', formatversion: '2', ...query };
      const text = new URLSearchParams(settings);
      const response = await get(`https://${host}/w/api.php?${text}`);
      const answer: (Answer & { error?: { info: string } }) | undefined =
        await response?.json();
      if (!answer || answer.error)
        throw new Error(`Wikimedia refused: ${answer?.error?.info}`);
      return answer as Answer;
    },
  };
}

/** Splits a long list into requests, and joins the answers. */
export async function inBatches<Answer>(
  names: string[],
  ask: (batch: string) => Promise<Answer[]>,
) {
  const unique = [...new Set(names)];
  const answers: Answer[] = [];
  for (let at = 0; at < unique.length; at += BATCH)
    answers.push(...(await ask(unique.slice(at, at + BATCH).join('|'))));
  return answers;
}
