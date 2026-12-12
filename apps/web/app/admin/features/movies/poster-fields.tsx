import { Disclosure } from '@shelfspace/ui/disclosure';
import { ImageField } from '@shelfspace/ui/image-field';
import { Select } from '@shelfspace/ui/select';
import { TextField } from '@shelfspace/ui/text-field';
import { useState } from 'react';
import { licenseOptions } from './licenses.ts';
import type { EditedMovie } from './movie-form.server.ts';
import { preparePoster } from './prepare-poster.ts';
import { describeLicense } from './summaries.ts';

export type PosterFieldsProps = {
  poster: EditedMovie['poster'] | undefined;
  /** The name of an image that is stored, but not saved with the movie yet. */
  upload: string | undefined;
  disabled: boolean;
  hasProblem: boolean;
};

export function PosterFields({
  poster,
  upload,
  disabled,
  hasProblem,
}: PosterFieldsProps) {
  const [glow, setGlow] = useState<string>();
  return (
    <fieldset className="min-w-0">
      <legend className="mb-4 text-xl font-extrabold">Poster</legend>
      <ImageField
        // A stored image replaces the picked file.
        key={upload}
        label="Image"
        name="image"
        accept="image/webp,image/jpeg,image/png,image/avif"
        hint="Use a poster that we may show. We make it smaller for you."
        current={upload ? `/images/${upload}` : poster?.src}
        prepare={async (file) => {
          const { file: smaller, glow } = await preparePoster(file);
          setGlow(glow);
          return smaller;
        }}
      />
      <input type="hidden" name="upload" value={upload ?? ''} />
      <input type="hidden" name="hasPoster" value={poster ? 'yes' : ''} />
      <input type="hidden" name="glow" value={glow ?? ''} />
      <div className="mt-5 border-y-2 border-line py-2.5">
        <Disclosure
          title="License"
          note={describeLicense(poster)}
          defaultOpen={disabled}
          // A new image needs its own license.
          opensOn={hasProblem || Boolean(glow || upload)}
        >
          <div className="grid gap-5">
            <Select
              variant="form"
              label="License"
              name="license"
              options={licenseOptions}
              defaultValue={poster?.license ?? undefined}
              placeholder="Pick a license"
              disabled={disabled}
            />
            <TextField
              label="Name of the image"
              name="file"
              maxLength={300}
              defaultValue={poster?.file}
              hint="As its source calls it."
            />
            <TextField
              label="Author"
              name="author"
              maxLength={200}
              defaultValue={poster?.author ?? ''}
              hint="Needed unless the image is in the public domain or CC0."
            />
            <TextField
              label="Link to the source"
              name="source"
              type="url"
              maxLength={1000}
              defaultValue={poster?.source}
              hint="The page that proves the license."
            />
          </div>
        </Disclosure>
      </div>
    </fieldset>
  );
}
