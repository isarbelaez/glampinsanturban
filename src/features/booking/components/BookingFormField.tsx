import React from 'react';
import { cn } from '@/lib/utils';

interface BookingFormFieldProps {
  label: string;
  error?: string;
  children: React.ReactNode;
  className?: string;
  /** Id of the control this label describes (also used to build the error id). */
  htmlFor?: string;
}

export function BookingFormField({
  label,
  error,
  children,
  className,
  htmlFor,
}: BookingFormFieldProps) {
  return (
    <div className={cn('space-y-2', className)}>
      <label htmlFor={htmlFor} className="text-foreground block text-sm font-medium">
        {label}
      </label>
      <div className="relative">{children}</div>
      {error && <FieldError id={htmlFor ? `${htmlFor}-error` : undefined}>{error}</FieldError>}
    </div>
  );
}

export function FieldError({ id, children }: { id?: string; children: React.ReactNode }) {
  return (
    <p id={id} role="alert" className="text-destructive text-sm">
      <span className="font-semibold">Error: </span>
      {children}
    </p>
  );
}
