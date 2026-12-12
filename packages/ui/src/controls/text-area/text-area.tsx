import type { ComponentProps } from 'react';
import { Field, type FieldNotes } from '../field/field.tsx';

export type TextAreaProps = Omit<ComponentProps<'textarea'>, 'id'> & FieldNotes;

/** A field for several lines. It grows with its text where browsers can. */
export function TextArea({ label, hint, error, ...props }: TextAreaProps) {
  return (
    <Field label={label} hint={hint} error={error}>
      {(control) => (
        <textarea
          {...control}
          rows={3}
          className="field-sizing-content min-h-24 w-full rounded-control border-2 border-edge bg-control px-4 py-3 text-[17px] aria-invalid:border-danger"
          {...props}
        />
      )}
    </Field>
  );
}
