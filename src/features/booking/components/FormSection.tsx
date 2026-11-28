import React from 'react';

interface FormSectionProps {
  step: number;
  title: string;
  children: React.ReactNode;
}

/** One numbered fieldset of the booking form. */
export function FormSection({ step, title, children }: FormSectionProps) {
  return (
    <fieldset className="bg-card border-border min-w-0 rounded-lg border p-5 md:p-8">
      <legend className="float-left mb-6 flex w-full items-center gap-3">
        <span
          aria-hidden="true"
          className="bg-primary text-primary-foreground font-display flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold"
        >
          {step}
        </span>
        <span className="font-display text-foreground text-2xl font-semibold tracking-[-0.02em]">
          {title}
        </span>
      </legend>
      <div className="clear-both space-y-5">{children}</div>
    </fieldset>
  );
}
