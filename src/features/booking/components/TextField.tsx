import React from 'react';
import { BookingFormField } from './BookingFormField';
import { controlClass } from './fieldStyles';

interface TextFieldProps extends Omit<React.ComponentProps<'input'>, 'id' | 'className'> {
  id: string;
  label: string;
  error?: string;
}

/** Labelled text input wired to its "Error:" message through aria-describedby. */
export function TextField({ id, label, error, ...inputProps }: TextFieldProps) {
  return (
    <BookingFormField label={label} htmlFor={id} error={error}>
      <input
        {...inputProps}
        id={id}
        aria-invalid={!!error || undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className={controlClass(!!error)}
      />
    </BookingFormField>
  );
}
