export type LegalFacts = {
  /** The person or company that runs the site. */
  owner: string;
  email: string;
  /** Where people can send letters. */
  address: string;
  /** The country whose law applies, such as "Ireland". */
  country: string;
  youngestAge: number;
  /** When the text last changed, such as "December 12, 2026". */
  updated: string;
};

/**
 * Only the owner can give these facts. The live site shows the privacy policy
 * and the terms once all of them are here. Development shows a draft.
 */
export const legalFacts: LegalFacts | null = null;

const toConfirm = (what: string) => `[TO CONFIRM: ${what}]`;

export const draftFacts: LegalFacts = {
  owner: toConfirm('legal owner'),
  email: toConfirm('contact email'),
  address: toConfirm('postal address'),
  country: toConfirm('country'),
  youngestAge: 16,
  updated: toConfirm('date'),
};
