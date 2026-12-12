import { type ComponentProps, useId } from 'react';

export type TextFieldProps = Omit<ComponentProps<'input'>, 'id'> & {
  label: string;
  hint?: string | undefined;
  /** Explains what to fix. It replaces the hint. */
  error?: string | undefined;
};

export function TextField({ label, hint, error, ...props }: TextFieldProps) {
  const id = useId();
  const note = error ?? hint;
  return (
    <div>
      <label htmlFor={id} className="mb-2 block font-semibold">
        {label}
      </label>
      <input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={note ? `${id}-note` : undefined}
        className="h-13 w-full rounded-control border-2 border-edge bg-control px-4 text-[17px] aria-invalid:border-danger"
        {...props}
      />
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
