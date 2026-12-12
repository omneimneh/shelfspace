export type Selection = {
  genre?: string | undefined;
  decade?: string | undefined;
  service?: string | undefined;
  country?: string | undefined;
  words?: string;
};

/** Says in words what the list holds, for headings and search engines. */
export function describeSelection(selection: Selection) {
  const { genre, decade, service, country, words } = selection;
  if (!Object.values(selection).some(Boolean)) return 'All movies';
  return [
    genre ? `${genre} movies` : 'Movies',
    decade ? `from the ${decade}` : '',
    country ? `made in ${country}` : '',
    service ? `on ${service}` : '',
    words ? `matching “${words}”` : '',
  ]
    .filter(Boolean)
    .join(' ');
}
