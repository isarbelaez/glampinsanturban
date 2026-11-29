import React from 'react';
import { controlClass } from './fieldStyles';

export interface SelectOption {
  value: string;
  label: string;
  /** Options that share a group are shown under it (an <optgroup>), in first-seen order. */
  group?: string;
}

interface SelectFieldProps {
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  placeholder: string;
  error?: boolean;
  id?: string;
}

const renderOption = (option: SelectOption) => (
  <option key={option.value} value={option.value}>
    {option.label}
  </option>
);

/** Groups options by their group label, keeping the order in which groups first appear. */
const groupOptions = (options: SelectOption[]) => {
  const groups = new Map<string, SelectOption[]>();
  for (const option of options) {
    const key = option.group ?? '';
    groups.set(key, [...(groups.get(key) ?? []), option]);
  }
  return [...groups];
};

export function SelectField({
  value,
  onChange,
  options,
  placeholder,
  error,
  id,
}: SelectFieldProps) {
  return (
    <div className="relative">
      <select
        id={id}
        aria-invalid={error || undefined}
        aria-describedby={error && id ? `${id}-error` : undefined}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={controlClass(error, 'select-field')}
      >
        <option value="" disabled>
          {placeholder}
        </option>
        {groupOptions(options).map(([group, items]) =>
          group ? (
            <optgroup key={group} label={group}>
              {items.map(renderOption)}
            </optgroup>
          ) : (
            items.map(renderOption)
          )
        )}
      </select>
    </div>
  );
}
