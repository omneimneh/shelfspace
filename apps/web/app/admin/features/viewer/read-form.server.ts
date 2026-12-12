/**
 * Reads a form that can hold a file. Returns null when it is too large.
 * A form stays in memory, so its size is checked before anything reads it.
 */
export async function readForm(request: Request, maxBytes: number) {
  const size = Number(request.headers.get('content-length') ?? Number.NaN);
  return size <= maxBytes ? await request.formData() : null;
}
