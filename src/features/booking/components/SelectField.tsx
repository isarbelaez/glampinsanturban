import React from 'react';
import { ChevronDown } from 'lucide-react';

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
        className={`focus:border-primary/50 text-foreground w-full cursor-pointer appearance-none rounded-xl border ${
          error ? 'border-red-500' : 'border-black/10'
        } h-12 bg-white/50 py-3 pr-12 pl-4 transition-colors focus:outline-none`}
      >
        <option value="" disabled className="text-black">
          {placeholder}
        </option>
        {options.map((option) => (
          <option key={option.value} value={option.value} className="text-black">
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDown
        className="text-foreground/40 pointer-events-none absolute top-1/2 right-4 -translate-y-1/2"
        size={18}
      />
    </div>
  );
}
