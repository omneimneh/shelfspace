import type { MetaDescriptor } from 'react-router';

type Matches = readonly ({ loaderData?: unknown } | undefined)[];

type ShareImage = {
  src: string;
  alt: string;
  width?: number;
  height?: number;
};

export type PageMeta = {
  /** The site adds its name. */
  title: string;
  description: string;
  path: string;
  /** For link previews. Pages without one share the picture of the site. */
  image?: ShareImage | undefined;
  /** Keeps the page out of search engines. Links to it still get a preview. */
  isPrivate?: boolean;
};

/** Its design is the "Share image" story in packages/ui. */
const SITE_IMAGE: ShareImage = {
  src: '/share.jpg',
  width: 1200,
  height: 630,
  alt: 'Shelfspace. Find a movie for tonight.',
};

/** Tags for search engines and link previews. Pass the `matches` of `meta`. */
export function pageMeta(
  matches: Matches,
  { title, description, path, image = SITE_IMAGE, isPrivate }: PageMeta,
): MetaDescriptor[] {
  const tags: MetaDescriptor[] = [
    { title: `${title} | Shelfspace` },
    { name: 'description', content: description },
    { property: 'og:title', content: title },
    { property: 'og:description', content: description },
    { property: 'og:type', content: 'website' },
    { property: 'og:site_name', content: 'Shelfspace' },
    { property: 'og:locale', content: 'en_US' },
  ];
  if (isPrivate) tags.push({ name: 'robots', content: 'noindex' });

  // Sharing tags need full addresses.
  const siteUrl = readSiteUrl(matches);
  if (!siteUrl) return tags;
  const url = new URL(path, siteUrl).href;
  const { width = 0, height = 0 } = image;
  if (!isPrivate) tags.push({ tagName: 'link', rel: 'canonical', href: url });
  return [
    ...tags,
    { property: 'og:url', content: url },
    { property: 'og:image', content: new URL(image.src, siteUrl).href },
    { property: 'og:image:alt', content: image.alt },
    ...(width && height
      ? [
          { property: 'og:image:width', content: String(width) },
          { property: 'og:image:height', content: String(height) },
        ]
      : []),
    {
      name: 'twitter:card',
      // The large card would cut off the top and bottom of a poster.
      content: height > width ? 'summary' : 'summary_large_image',
    },
  ];
}

/** The loader of the site layout sends the public address to every page. */
export function readSiteUrl(matches: Matches) {
  for (const match of matches) {
    const data = match?.loaderData;
    if (data && typeof data === 'object' && 'siteUrl' in data)
      return typeof data.siteUrl === 'string' ? data.siteUrl : undefined;
  }
  return undefined;
}
