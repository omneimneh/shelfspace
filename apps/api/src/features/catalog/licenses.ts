const creativeCommons = (name: string, path: string) => ({
  name,
  url: `https://creativecommons.org/${path}/`,
});

/** Only terms that allow commercial use. `null` means public domain in the US. */
export const licenses = {
  PUBLIC_DOMAIN: null,
  CC0: creativeCommons('CC0 1.0', 'publicdomain/zero/1.0'),
  CC_BY_3: creativeCommons('CC BY 3.0', 'licenses/by/3.0'),
  CC_BY_4: creativeCommons('CC BY 4.0', 'licenses/by/4.0'),
  CC_BY_SA_3: creativeCommons('CC BY-SA 3.0', 'licenses/by-sa/3.0'),
  CC_BY_SA_4: creativeCommons('CC BY-SA 4.0', 'licenses/by-sa/4.0'),
  /** The owner agreed. The source of the image explains where. */
  PERMISSION: { name: 'Used with permission', url: null },
};

export type LicenseName = keyof typeof licenses;

export const licenseNames = Object.keys(licenses) as LicenseName[];

/** Returns null for terms that are not on the list. */
export const findLicense = (name: string | null) =>
  licenseNames.find((key) => (licenses[key]?.name ?? null) === name) ?? null;
