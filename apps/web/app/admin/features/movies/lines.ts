/** Splits a text with one name on each line. */
export const readLines = (text: string) =>
  text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

type Actor = { name: string; role?: string | null };

const AS = ' as ';

/** Reads lines such as "Cary Grant as Roger Thornhill". */
export const readCast = (text: string): Actor[] =>
  readLines(text).map((line) => {
    const at = line.indexOf(AS);
    if (at < 0) return { name: line };
    return {
      name: line.slice(0, at).trim(),
      role: line.slice(at + AS.length).trim(),
    };
  });

export const writeCast = (cast: Actor[]) =>
  cast.map(({ name, role }) => (role ? name + AS + role : name)).join('\n');
