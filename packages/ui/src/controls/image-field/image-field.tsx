import {
  type ChangeEvent,
  type ComponentProps,
  useEffect,
  useState,
} from 'react';
import { Field, type FieldNotes } from '../field/field.tsx';

export type ImageFieldProps = Omit<
  ComponentProps<'input'>,
  'id' | 'type' | 'onChange'
> &
  FieldNotes & {
    /** The image that the form has now. */
    current?: string | undefined;
    /** Changes a picked file before the form sends it, such as its size. */
    prepare?: (file: File) => Promise<File>;
  };

/** Picks one image, and shows it before the form is sent. */
export function ImageField({
  label,
  hint,
  error,
  current,
  prepare,
  ...props
}: ImageFieldProps) {
  const [picked, setPicked] = useState<string>();
  const [problem, setProblem] = useState<string>();
  useEffect(
    () => () => {
      if (picked) URL.revokeObjectURL(picked);
    },
    [picked],
  );

  const pick = async ({
    currentTarget: input,
  }: ChangeEvent<HTMLInputElement>) => {
    const [file] = input.files ?? [];
    setProblem(undefined);
    if (!file) return setPicked(undefined);
    try {
      const ready = prepare ? await prepare(file) : file;
      if (input.files?.[0] !== file) return;
      const files = new DataTransfer();
      files.items.add(ready);
      input.files = files.files;
      setPicked(URL.createObjectURL(ready));
    } catch {
      input.value = '';
      setPicked(undefined);
      setProblem('This file is not an image that we can open.');
    }
  };

  const shown = picked ?? current;
  return (
    <div>
      {shown ? (
        <img
          src={shown}
          alt=""
          className="mb-4 max-h-96 w-auto max-w-full border-b-4 border-accent"
        />
      ) : (
        <div className="mb-4 flex aspect-2/3 max-h-72 items-center justify-center border-2 border-b-4 border-dashed border-edge border-b-accent text-muted">
          No image yet
        </div>
      )}
      <Field label={label} hint={hint} error={problem ?? error}>
        {(control) => (
          <input
            {...control}
            type="file"
            accept="image/*"
            onChange={pick}
            className="w-full text-[15px] text-muted file:mr-3 file:min-h-11 file:cursor-pointer file:rounded-control file:border-0 file:bg-foreground/15 file:px-4 file:font-bold file:text-foreground hover:file:bg-foreground/25"
            {...props}
          />
        )}
      </Field>
    </div>
  );
}
