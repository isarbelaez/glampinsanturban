import React from 'react';
import { ChevronDown } from 'lucide-react';
import { controlClass } from './fieldStyles';

export interface SelectOption {
  value: string;
  label: string;
}

interface SelectFieldProps {
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  placeholder: string;
  error?: boolean;
  id?: string;
}

export function SelectField({ value, onChange, options, placeholder, error, id }: SelectFieldProps) {
  return (
    <div className="relative">
      <select
        id={id}
        aria-invalid={error || undefined}
        aria-describedby={error && id ? `${id}-error` : undefined}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={controlClass(error, 'cursor-pointer appearance-none pr-12')}
      >
        <option value="" disabled>
          {placeholder}
        </option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDown
        aria-hidden="true"
        className="text-muted-foreground pointer-events-none absolute top-1/2 right-4 -translate-y-1/2"
        size={18}
      />
    </div>
  );
}
