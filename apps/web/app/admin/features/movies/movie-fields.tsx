import { Select } from '@shelfspace/ui/select';
import { TextArea } from '@shelfspace/ui/text-area';
import { TextField } from '@shelfspace/ui/text-field';
import { writeCast } from './lines.ts';
import type { EditedMovie } from './movie-form.server.ts';

export type MovieFieldsProps = {
  movie: EditedMovie | undefined;
  genres: string[];
  disabled: boolean;
};

const ONE_PER_LINE = 'One on each line.';

/** The facts of a movie. Every field except the first three can wait. */
export function MovieFields({ movie, genres, disabled }: MovieFieldsProps) {
  return (
    <div className="grid gap-5 sm:grid-cols-2">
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
          maxLength={2000}
          defaultValue={movie?.overview}
          hint="Write it in your own words. Most descriptions on other sites are protected."
        />
      </div>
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
      <div className="sm:col-span-2">
        <TextField
          label="Trailer on YouTube"
          name="trailerId"
          defaultValue={movie?.trailerId ?? ''}
          hint="Use only the channel of the studio or distributor."
        />
      </div>
    </div>
  );
}
