import { Button } from '@shelfspace/ui/button';
import { ChoiceGroup } from '@shelfspace/ui/choice-group';
import { Download } from '@shelfspace/ui/icons';
import { SearchField } from '@shelfspace/ui/search-field';
import { TextArea } from '@shelfspace/ui/text-area';
import { Form, useNavigate } from 'react-router';
import { paths } from '../../paths.ts';
import { csvTemplateLink } from './csv-template.ts';
import { type SourceId, sources } from './sources.ts';

export type ImportSourceProps = {
  source: SourceId;
  text: string;
  isBusy: boolean;
};

/** Where the movies come from. Words and ids stay in the address. */
export function ImportSource({ source, text, isBusy }: ImportSourceProps) {
  const navigate = useNavigate();
  const current = sources.filter(({ id }) => id === source);
  return (
    <div className="mt-8 grid max-w-4xl gap-6">
      <ChoiceGroup
        label="Import from"
        variant="card"
        options={sources.map(({ name, detail }) => ({ value: name, detail }))}
        value={current.map(({ name }) => name)}
        onChange={([picked]) => {
          const next = sources.find(({ name }) => name === picked);
          if (next) navigate(`${paths.import}?from=${next.id}`);
        }}
      />
      {source === 'csv' ? (
        <FileForm isBusy={isBusy} />
      ) : (
        <FindForm key={source} source={source} text={text} isBusy={isBusy} />
      )}
    </div>
  );
}

function FindForm({ source, text, isBusy }: ImportSourceProps) {
  return (
    <Form
      // A tall field has its button below, and a short one has it beside.
      className={`flex gap-4 ${source === 'ids' ? 'flex-col items-start' : 'flex-wrap items-end'}`}
    >
      <input type="hidden" name="from" value={source} />
      <div className="w-full max-w-md">
        {source === 'search' ? (
          <SearchField
            label="Title, director, or year"
            name="q"
            required
            maxLength={100}
            defaultValue={text}
          />
        ) : (
          <TextArea
            label="Wikidata or IMDb ids"
            name="q"
            required
            maxLength={2000}
            defaultValue={text}
            hint="Up to 30, one on each line. Links work too."
          />
        )}
      </div>
      <Button type="submit" size="small" disabled={isBusy}>
        Find movies
      </Button>
    </Form>
  );
}

function FileForm({ isBusy }: { isBusy: boolean }) {
  return (
    <Form
      method="post"
      encType="multipart/form-data"
      className="flex flex-wrap items-end gap-4"
    >
      <label className="block max-w-full">
        <span className="mb-2 block font-semibold">File</span>
        <input
          type="file"
          name="file"
          accept=".csv,text/csv"
          required
          className="max-w-full text-[15px] text-muted file:mr-3 file:min-h-11 file:cursor-pointer file:rounded-control file:border-0 file:bg-foreground/15 file:px-4 file:font-bold file:text-foreground"
        />
      </label>
      <Button type="submit" size="small" disabled={isBusy}>
        Read file
      </Button>
      <Button asChild variant="secondary" size="small">
        <a href={csvTemplateLink} download="movies-template.csv">
          <Download aria-hidden />
          Download template
        </a>
      </Button>
    </Form>
  );
}
