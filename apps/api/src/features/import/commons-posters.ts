import type { LicenseName } from '../catalog/licenses.ts';
import type { OpenPoster } from './open-data.ts';
import { inBatches, type WikimediaApi } from './wikimedia-api.ts';

/** Commons makes copies in a few widths only. */
const WIDTH = '960';

type Facts = Partial<
  Record<'License' | 'Artist' | 'ObjectName', { value: string }>
>;
type Page = {
  title: string;
  imageinfo?: {
    mime: string;
    thumburl: string;
    thumbwidth: number;
    thumbheight: number;
    descriptionurl: string;
    extmetadata: Facts;
  }[];
};

/** Finds the posters that we may show. The others are left out. */
export async function loadPosters(api: WikimediaApi, files: string[]) {
  const pages = await inBatches(
    files.map((file) => `File:${file}`),
    async (titles) => {
      const { query } = await api.ask<{ query: { pages: Page[] } }>(
        'commons.wikimedia.org',
        {
          action: 'query',
          prop: 'imageinfo',
          iiprop: 'url|mime|extmetadata',
          iiurlwidth: WIDTH,
          titles,
        },
      );
      return query.pages;
    },
  );
  return new Map(
    pages.flatMap((page): [string, OpenPoster][] => {
      const poster = readPoster(page);
      return poster ? [[page.title.slice('File:'.length), poster]] : [];
    }),
  );
}

function readPoster({ title, imageinfo }: Page): OpenPoster | null {
  const [image] = imageinfo ?? [];
  if (!image || !/^image\/(jpeg|webp)$/.test(image.mime)) return null;
  const { License, Artist, ObjectName } = image.extmetadata;
  const license = readLicense(License?.value ?? '');
  const author = readAuthor(Artist?.value ?? '', license);
  const needsAuthor = license !== 'PUBLIC_DOMAIN' && license !== 'CC0';
  if (!license || (needsAuthor && !author)) return null;
  const name = title.slice('File:'.length).replace(/\.\w+$/, '');
  return {
    url: image.thumburl.split('?')[0] ?? '',
    width: image.thumbwidth,
    height: image.thumbheight,
    file: (toText(ObjectName?.value ?? '') || name).slice(0, 300),
    author,
    source: image.descriptionurl,
    license,
  };
}

const ccLicenses: Record<string, LicenseName> = {
  'cc-by-3.0': 'CC_BY_3',
  'cc-by-4.0': 'CC_BY_4',
  'cc-by-sa-3.0': 'CC_BY_SA_3',
  'cc-by-sa-4.0': 'CC_BY_SA_4',
  'cc-zero': 'CC0',
  cc0: 'CC0',
};

/** Reads the code that Commons gives a license, such as `cc-by-4.0`. */
export const readLicense = (code: string): LicenseName | null =>
  code === 'pd' || code.startsWith('pd-')
    ? 'PUBLIC_DOMAIN'
    : (ccLicenses[code] ?? null);

/** Commons writes these facts in HTML. We keep only the words. */
const toText = (html: string) =>
  html
    .replace(/<style.*?<\/style>/gs, '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/&nbsp;|\s+/g, ' ')
    .trim();

/** Public domain pages often name a notice here instead of a person. */
const NOT_A_PERSON =
  /unknown|anonymous|uncredited|not credited|not mentioned|employee|copyright|©|distribut|incorporate/i;

function readAuthor(html: string, license: LicenseName | null) {
  const author = toText(html).slice(0, 200);
  const isNotice = license === 'PUBLIC_DOMAIN' && NOT_A_PERSON.test(author);
  return author && !isNotice ? author : null;
}
