import type { graphql } from '@shelfspace/api-client/graphql';

type License = ReturnType<typeof graphql.scalar<'PosterLicense'>>;

const names: Record<License, string> = {
  PUBLIC_DOMAIN: 'Public domain in the US',
  CC0: 'CC0 1.0',
  CC_BY_4: 'CC BY 4.0',
  CC_BY_3: 'CC BY 3.0',
  CC_BY_SA_4: 'CC BY-SA 4.0',
  CC_BY_SA_3: 'CC BY-SA 3.0',
  PERMISSION: 'The owner gave us permission',
};

/** Only terms that let a business show the poster. */
export const licenseOptions = Object.entries(names).map(([value, text]) => ({
  value,
  text,
}));

const isLicense = (value: string): value is License =>
  Object.hasOwn(names, value);

export const findLicense = (value: string) =>
  isLicense(value) ? value : undefined;
