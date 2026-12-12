import { FixableError } from '@shelfspace/api-client/request.server';
import type { MovieValues } from '../movies/movie-values.server.ts';
import { ask } from '../viewer/ask.server.ts';
import { readForm } from '../viewer/read-form.server.ts';
import { readFile } from './find-movies.server.ts';
import type { Found } from './found.ts';
import { Complete, ImportOpen, ImportOwn } from './import-queries.ts';

const LARGEST_FORM = 1_000_000;

/** One choice from the page. Each has the title, to explain a problem. */
export type Order =
  | { do: 'add'; title: string; wikidataId: string }
  | { do: 'add'; title: string; values: MovieValues }
  | { do: 'complete'; title: string; wikidataId: string; id: string };

export type ImportOutcome = {
  found?: Found[];
  note?: string;
  problems: string[];
};

/** Reads a CSV file, or carries out the choices from the page. */
export async function runImport(request: Request): Promise<ImportOutcome> {
  const form = await readForm(request, LARGEST_FORM);
  if (!form) return { problems: ['Use a file of up to 1 MB.'] };
  const file = form.get('file');
  if (file instanceof File) return readFile(request, await file.text());
  // The API checks every value again, so a changed form gains nothing.
  const orders: Order[] = JSON.parse(String(form.get('orders') ?? '[]'));
  const problems: string[] = [];
  const counts = { add: 0, complete: 0 };
  // One after another, so the sources never see a burst of requests.
  for (const order of orders) {
    try {
      await carryOut(request, order);
      counts[order.do]++;
    } catch (error) {
      if (!(error instanceof FixableError)) throw error;
      problems.push(`${order.title}: ${error.message}`);
    }
  }
  return { note: describeCounts(counts), problems };
}

function carryOut(request: Request, order: Order): Promise<unknown> {
  if (order.do === 'complete') {
    const { id, wikidataId } = order;
    return ask(request, Complete, { id, wikidataId });
  }
  return 'values' in order
    ? ask(request, ImportOwn, { movie: order.values })
    : ask(request, ImportOpen, { id: order.wikidataId });
}

export function describeCounts(counts: Record<Order['do'], number>) {
  const { add, complete } = counts;
  const added = add === 1 ? '1 draft added.' : `${add} drafts added.`;
  if (!complete) return added;
  const filled =
    complete === 1 ? '1 movie completed.' : `${complete} movies completed.`;
  return add ? `${added} ${filled}` : filled;
}
