import { type ReactNode, useId } from 'react';

export type FieldNotes = {
  label: string;
  hint?: string | undefined;
  /** Explains what to fix. It replaces the hint. */
  error?: string | undefined;
};

export type FieldProps = FieldNotes & {
  /** Spread these on the control, so screen readers read the label and note. */
  children: (control: {
    id: string;
    'aria-invalid': true | undefined;
    'aria-describedby': string | undefined;
  }) => ReactNode;
};

/** The label above a control, and the hint or error below it. */
export function Field({ label, hint, error, children }: FieldProps) {
  const id = useId();
  const note = error ?? hint;
  return (
    <div>
      <label htmlFor={id} className="mb-2 block font-semibold">
        {label}
      </label>
      {children({
        id,
        'aria-invalid': error ? true : undefined,
        'aria-describedby': note ? `${id}-note` : undefined,
      })}
      {note ? (
        <p
          id={`${id}-note`}
          className={`mt-1.5 text-[15px] leading-snug ${error ? 'text-danger' : 'text-muted'}`}
        >
          {note}
        </p>
      ) : null}
    </div>
  );
}
