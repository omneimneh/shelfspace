export const statuses = [
  { name: 'All', status: null },
  { name: 'Published', status: 'PUBLISHED' },
  { name: 'Drafts', status: 'DRAFT' },
] as const;

/** Finds the status in an address. Anything unknown shows every movie. */
export const readStatus = (name: string | null) =>
  statuses.find((status) => status.name === name) ?? statuses[0];

const gapNames = { SYNOPSIS: 'a synopsis', POSTER: 'a poster' };

/** Says what a draft needs, such as "Needs a synopsis and a poster". */
export const describeGaps = (gaps: (keyof typeof gapNames)[]) =>
  gaps.length
    ? `Needs ${gaps.map((gap) => gapNames[gap]).join(' and ')}`
    : 'Ready to publish';
