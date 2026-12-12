import { Button } from '@shelfspace/ui/button';
import { Shelf, ShelfItem } from '@shelfspace/ui/shelf';
import { Switch } from '@shelfspace/ui/switch';
import { useState } from 'react';
import { Duplicate } from './duplicate.tsx';
import {
  type Decision,
  decideFor,
  describeFound,
  type Found,
} from './found.ts';
import type { Order } from './run-import.server.ts';

const GLOW = '#ffb23e';

export type ImportBoardProps = {
  found: Found[];
  isBusy: boolean;
  onImport: (orders: Order[]) => void;
};

/** Found movies stand on a shelf. The ones that come in are lit. */
export function ImportBoard({ found, isBusy, onImport }: ImportBoardProps) {
  const [decisions, setDecisions] = useState(
    () => new Map(found.map((movie) => [movie.key, decideFor(movie)])),
  );
  const decide = (key: string, decision: Decision) =>
    setDecisions(new Map(decisions).set(key, decision));

  const orders = found.flatMap((movie) =>
    toOrder(movie, decisions.get(movie.key)),
  );
  const waiting = found.filter(({ key }) => !decisions.get(key)).length;
  const count = (number: number) =>
    number === 1 ? '1 movie' : `${number} movies`;
  return (
    <>
      <div className="mx-[calc(-1*max(1rem,3vw))]">
        <Shelf
          title={`Found ${count(found.length)}`}
          empty="We found no movies. Try other words."
          controls={
            orders.length ? (
              <Button
                size="small"
                disabled={isBusy}
                onClick={() => onImport(orders)}
              >
                {isBusy ? 'Importing' : `Import ${count(orders.length)}`}
              </Button>
            ) : undefined
          }
        >
          {found.map((movie) => {
            const decision = decisions.get(movie.key);
            const kind = movie.match?.kind;
            const isChoice = kind !== 'SAME' && kind !== 'POSSIBLE';
            return (
              <ShelfItem
                key={movie.key}
                link={<span>{movie.title}</span>}
                details={describeFound(movie)}
                image={movie.poster ?? undefined}
                isDim={!decision || decision === 'skip'}
                glow={GLOW}
                note={
                  isChoice ? (
                    <Switch
                      label={
                        <>
                          Import<span className="sr-only"> {movie.title}</span>
                        </>
                      }
                      checked={decision === 'add'}
                      onChange={(isOn) =>
                        decide(movie.key, isOn ? 'add' : 'skip')
                      }
                    />
                  ) : undefined
                }
              />
            );
          })}
        </Shelf>
      </div>
      {waiting ? (
        <p className="mt-6">
          {count(waiting)} {waiting === 1 ? 'needs' : 'need'} your decision.
        </p>
      ) : null}
      {found.map((movie) =>
        movie.match?.kind === 'POSSIBLE' ? (
          <Duplicate
            key={movie.key}
            found={movie}
            match={movie.match}
            decision={decisions.get(movie.key)}
            onDecide={(decision) => decide(movie.key, decision)}
          />
        ) : null,
      )}
    </>
  );
}

function toOrder(movie: Found, decision: Decision | undefined): Order[] {
  const { key, title, values, match } = movie;
  if (decision === 'complete' && match)
    return [{ do: 'complete', title, wikidataId: key, id: match.movie.id }];
  if (decision !== 'add') return [];
  return values
    ? [{ do: 'add', title, values }]
    : [{ do: 'add', title, wikidataId: key }];
}
