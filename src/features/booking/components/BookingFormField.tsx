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
      <label htmlFor={htmlFor} className="text-foreground/80 block text-sm font-medium tracking-wide">
        {label}
      </label>
      <div className="relative">{children}</div>
      {error && (
        <p
          id={htmlFor ? `${htmlFor}-error` : undefined}
          role="alert"
          className="animate-in fade-in slide-in-from-top-1 mt-1 text-xs text-red-600 duration-200"
        >
          <span className="font-bold">Error: </span>
          {error}
        </p>
      )}
    </div>
  );
}
