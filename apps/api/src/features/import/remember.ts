const LONGEST_AGE = 15 * 60_000;
const MOST = 500;

/**
 * Keeps answers for a short time. People look at movies and then import them,
 * so this saves the second round of requests.
 */
export function remember<Answer extends { wikidataId: string }>(
  load: (ids: string[]) => Promise<Answer[]>,
) {
  const kept = new Map<string, { answer: Answer; until: number }>();
  return async (ids: string[]) => {
    const now = Date.now();
    for (const [id, { until }] of kept)
      if (until < now || kept.size > MOST) kept.delete(id);
    const missing = ids.filter((id) => !kept.has(id));
    const loaded = missing.length ? await load(missing) : [];
    const answers = new Map(loaded.map((item) => [item.wikidataId, item]));
    for (const [id, answer] of answers)
      kept.set(id, { answer, until: now + LONGEST_AGE });
    return ids.flatMap((id) => answers.get(id) ?? kept.get(id)?.answer ?? []);
  };
}
