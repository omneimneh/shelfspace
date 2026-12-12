import type { ReactNode } from 'react';

export type FactListProps = {
  facts: { name: string; value: ReactNode }[];
};

/** Names and values in two columns. Facts without a value stay hidden. */
export function FactList({ facts }: FactListProps) {
  return (
    <dl>
      {facts
        .filter(({ value }) => value)
        .map(({ name, value }) => (
          <div key={name} className="flex gap-4 border-t border-line py-3">
            <dt className="w-26 shrink-0 text-muted">{name}</dt>
            <dd className="min-w-0">{value}</dd>
          </div>
        ))}
    </dl>
  );
}
