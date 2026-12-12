import { ChoiceGroup } from '@shelfspace/ui/choice-group';
import { Table } from '@shelfspace/ui/table';
import {
  compareFacts,
  type Decision,
  type Found,
  type Match,
} from './found.ts';

const names: Record<Decision, string> = {
  add: 'Different movie, import it',
  complete: 'Same movie, fill in missing details',
  skip: 'Skip it',
};

export type DuplicateProps = {
  found: Found;
  match: Match;
  decision: Decision | undefined;
  onDecide: (decision: Decision) => void;
};

/** Shows two movies side by side, so a person can tell if they are one. */
export function Duplicate({
  found,
  match,
  decision,
  onDecide,
}: DuplicateProps) {
  const facts = compareFacts(found, match);
  // A file has no Wikidata id, so it cannot fill in a movie that we have.
  const choices: Decision[] = found.values
    ? ['add', 'skip']
    : ['add', 'complete', 'skip'];
  return (
    <section
      aria-label={`Possible duplicate: ${found.title}`}
      className="mt-10 grid gap-x-12 gap-y-5 bg-panel p-5 md:p-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]"
    >
      <div>
        <h2 className="text-2xl font-extrabold">Same {found.title}?</h2>
        <p className="mt-2 mb-5">
          {describeDifferences(
            facts.filter(({ isDifferent }) => isDifferent).length,
          )}
        </p>
        <ChoiceGroup
          label={`Decide on ${found.title}`}
          options={choices.map((choice) => names[choice])}
          value={decision ? [names[decision]] : []}
          onChange={([picked]) => {
            const choice = choices.find((key) => names[key] === picked);
            if (choice) onDecide(choice);
          }}
        />
      </div>
      <Table
        label={`Facts of ${found.title}`}
        rows={facts}
        rowKey={({ name }) => name}
        columns={[
          { header: 'Fact', cell: ({ name }) => name },
          { header: 'In your catalog', cell: ({ ours }) => ours || 'Unknown' },
          {
            header: 'Coming in',
            cell: ({ theirs, isDifferent }) =>
              isDifferent ? (
                <span className="font-bold text-accent">
                  {theirs}
                  <span className="sr-only"> (different)</span>
                </span>
              ) : (
                theirs || 'Unknown'
              ),
          },
        ]}
      />
    </section>
  );
}

function describeDifferences(count: number) {
  if (count === 0) return 'Every fact that we can compare matches.';
  return count === 1
    ? 'They look the same, but 1 fact differs.'
    : `They look the same, but ${count} facts differ.`;
}
