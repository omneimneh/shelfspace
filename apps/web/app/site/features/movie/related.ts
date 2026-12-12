type Reason = 'DIRECTOR' | 'ACTOR' | 'GENRE' | 'DECADE';

/** Says why the movies in a group fit the one on the page. */
export function describeReason({
  reason,
  name,
}: {
  reason: Reason;
  name: string;
}) {
  const texts: Record<Reason, string> = {
    DIRECTOR: `Directed by ${name}`,
    ACTOR: `With ${name}`,
    GENRE: `More ${name.toLowerCase()} movies`,
    DECADE: `From the ${name}`,
  };
  return texts[reason];
}
