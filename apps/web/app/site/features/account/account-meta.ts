/** These pages are private steps, so search engines skip them. */
export const accountMeta = (title: string) => [
  { title: `${title} | Shelfspace` },
  { name: 'robots', content: 'noindex' },
];
