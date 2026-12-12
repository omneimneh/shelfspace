/** Admin is private, so search engines skip it. */
export const adminMeta = (title: string) => [
  { title: `${title} | Shelfspace admin` },
  { name: 'robots', content: 'noindex' },
];
