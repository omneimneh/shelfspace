import type { MetaDescriptor } from 'react-router';

export type PageMeta = {
  title: string;
  description: string;
  path: string;
  image?: string | undefined;
  /** The public address. Sharing tags need full URLs, so they wait for it. */
  siteUrl?: string | undefined;
};

export function pageMeta({
  title,
  description,
  path,
  image,
  siteUrl,
}: PageMeta): MetaDescriptor[] {
  const tags: MetaDescriptor[] = [
    { title },
    { name: 'description', content: description },
    { property: 'og:title', content: title },
    { property: 'og:description', content: description },
    { property: 'og:type', content: 'website' },
    { property: 'og:site_name', content: 'Shelfspace' },
  ];
  if (!siteUrl) return tags;

  const url = new URL(path, siteUrl).href;
  tags.push(
    { tagName: 'link', rel: 'canonical', href: url },
    { property: 'og:url', content: url },
  );
  if (image) {
    tags.push(
      { property: 'og:image', content: new URL(image, siteUrl).href },
      { name: 'twitter:card', content: 'summary_large_image' },
    );
  }
  return tags;
}
