import { Disclosure } from '@shelfspace/ui/disclosure';
import { Select } from '@shelfspace/ui/select';
import { TextArea } from '@shelfspace/ui/text-area';
import { TextField } from '@shelfspace/ui/text-field';
import type { ReactNode } from 'react';
import { writeCast } from './lines.ts';
import type { EditedMovie } from './movie-form.server.ts';
import { describeDetails, describePeople } from './summaries.ts';

export type MovieFieldsProps = {
  movie: EditedMovie | undefined;
  genres: string[];
  disabled: boolean;
  /** A problem can be in a closed section. */
  hasProblem: boolean;
};

const ONE_PER_LINE = 'One on each line.';

/** The facts of a movie. Those that can wait are in sections of their own. */
export function MovieFields({
  movie,
  genres,
  disabled,
  hasProblem,
}: MovieFieldsProps) {
  // Nobody can press a button inside a disabled form, so all of it shows.
  const section = { defaultOpen: disabled, opensOn: hasProblem };
  return (
    <div>
      <FieldGrid>
        <div className="sm:col-span-2">
          <TextField
            label="Title"
            name="title"
            required
            maxLength={200}
            defaultValue={movie?.title}
            autoComplete="off"
          />
        </div>
        <TextField
          label="Year"
          name="year"
          type="number"
          inputMode="numeric"
          required
          min={1888}
          defaultValue={movie?.year}
        />
        <Select
          variant="form"
          label="Genre"
          name="genre"
          options={genres.map((genre) => ({ value: genre, text: genre }))}
          defaultValue={movie?.genre}
          placeholder="Pick a genre"
          disabled={disabled}
        />
        <div className="sm:col-span-2">
          <TextArea
            label="Synopsis"
            name="overview"
            rows={5}
            maxLength={2000}
            defaultValue={movie?.overview}
            hint="Write it in your own words. Most descriptions on other sites are protected."
          />
        </div>
      </FieldGrid>
      <div className="mt-8 divide-y-2 divide-line border-y-2 border-line *:py-2.5">
        <Disclosure title="People" note={describePeople(movie)} {...section}>
          <FieldGrid>
            <TextArea
              label="Directors"
              name="directors"
              defaultValue={movie?.directors.join('\n')}
              hint={ONE_PER_LINE}
            />
            <TextArea
              label="Writers"
              name="writers"
              defaultValue={movie?.writers.join('\n')}
              hint={ONE_PER_LINE}
            />
            <div className="sm:col-span-2">
              <TextArea
                label="Cast"
                name="cast"
                rows={5}
                defaultValue={movie && writeCast(movie.cast)}
                hint="Leads first, one on each line, such as: Cary Grant as Roger Thornhill"
              />
            </div>
            <TextArea
              label="Composers"
              name="composers"
              defaultValue={movie?.composers.join('\n')}
              hint={ONE_PER_LINE}
            />
          </FieldGrid>
        </Disclosure>
        <Disclosure
          title="Details and links"
          note={describeDetails(movie)}
          {...section}
        >
          <FieldGrid>
            <TextArea
              label="Countries"
              name="countries"
              defaultValue={movie?.countries.join('\n')}
              hint={ONE_PER_LINE}
            />
            <TextField
              label="Length in minutes"
              name="minutes"
              type="number"
              inputMode="numeric"
              min={1}
              max={1000}
              defaultValue={movie?.minutes ?? ''}
            />
            <TextField
              label="IMDb link"
              name="imdbId"
              defaultValue={movie?.imdbId ?? ''}
              hint="Or the id, such as tt0053125."
            />
            <TextField
              label="Trailer on YouTube"
              name="trailerId"
              defaultValue={movie?.trailerId ?? ''}
              hint="Use only the channel of the studio or distributor."
            />
          </FieldGrid>
        </Disclosure>
      </div>
    </div>
  );
}

const FieldGrid = ({ children }: { children: ReactNode }) => (
  <div className="grid gap-5 sm:grid-cols-2">{children}</div>
);
