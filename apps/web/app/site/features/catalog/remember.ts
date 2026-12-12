/**
 * Keeps an answer that is the same for every visitor.
 *
 * An old answer is still sent once, while a new one loads in the background.
 * So only the first visitor waits, and the pages survive a short API failure.
 * Never use this for anything that depends on who asks.
 */
export function remember<Value>(
  load: () => Promise<Value>,
  freshFor: number,
): () => Promise<Value> {
  let kept: { value: Value; until: number } | undefined;
  let loading: Promise<Value> | undefined;

  const refresh = async () => {
    try {
      const value = await load();
      kept = { value, until: Date.now() + freshFor };
      return value;
    } finally {
      loading = undefined;
    }
  };

  return async () => {
    if (kept && Date.now() < kept.until) return kept.value;
    loading ??= refresh();
    if (!kept) return loading;
    loading.catch(() => {});
    return kept.value;
  };
}
