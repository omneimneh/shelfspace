export type Selection = {
  genre?: string | undefined;
  decade?: string | undefined;
  service?: string | undefined;
  words?: string;
};

/** Says in words what the list holds, for headings and search engines. */
export function describeSelection(selection: Selection) {
  const { genre, decade, service, words } = selection;
  if (!genre && !decade && !service && !words) return 'All movies';
  return [
    genre ? `${genre} movies` : 'Movies',
    decade ? `from the ${decade}` : '',
    service ? `on ${service}` : '',
    words ? `matching “${words}”` : '',
  ]
    .filter(Boolean)
    .join(' ');
}
