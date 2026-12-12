import type { ComponentProps } from 'react';
import { Field, type FieldNotes } from '../field/field.tsx';

export type TextFieldProps = Omit<ComponentProps<'input'>, 'id'> & FieldNotes;

export function TextField({ label, hint, error, ...props }: TextFieldProps) {
  return (
    <Field label={label} hint={hint} error={error}>
      {(control) => (
        <input
          {...control}
          className="h-13 w-full rounded-control border-2 border-edge bg-control px-4 text-[17px] aria-invalid:border-danger"
          {...props}
        />
      )}
    </Field>
  );
}
