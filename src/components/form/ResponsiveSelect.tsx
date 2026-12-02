import { Fragment } from 'react';
import {
  NativeSelect,
  NativeSelectOptGroup,
  NativeSelectOption,
} from '@/components/ui/native-select';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { DESKTOP_QUERY, useMediaQuery } from './useMediaQuery';

export interface SelectOption {
  value: string;
  label: string;
  /** Options that share a group are listed under it, in first-seen order. */
  group?: string;
}

export type FieldTone = 'light' | 'ink';

interface ResponsiveSelectProps {
  id: string;
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  /** Submitted with a plain form (GET). */
  name?: string;
  placeholder?: string;
  /** light: sand page fields. ink: the hero's dark glass bar. */
  tone?: FieldTone;
  invalid?: boolean;
  'aria-describedby'?: string;
  'aria-label'?: string;
}

// The site's field proportions (48 px) on top of the ReUI controls.
const triggerTone: Record<FieldTone, string> = {
  light:
    'border-border bg-card text-foreground focus-visible:ring-ring/40 w-full rounded-lg px-4 text-base data-[size=default]:h-12',
  ink: 'w-full rounded-md border-white/15 bg-white/10 px-3 text-sm text-white data-[size=default]:h-12 data-placeholder:text-white/70 [&_svg]:text-white/80',
};
const nativeTone: Record<FieldTone, string> = {
  light:
    '[&_select]:border-border [&_select]:bg-card [&_select]:text-foreground w-full [&_select]:h-12 [&_select]:rounded-lg [&_select]:pr-11 [&_select]:pl-4 [&_select]:text-base [&_svg]:right-4',
  ink: 'w-full [&_select]:h-12 [&_select]:rounded-md [&_select]:border-white/15 [&_select]:bg-white/10 [&_select]:pr-10 [&_select]:pl-3 [&_select]:text-sm [&_select]:text-white [&_select]:scheme-dark [&_svg]:right-3 [&_svg]:text-white/80',
};

// Radix Select reserves "" for "no value", so an explicit empty option (e.g. "Cualquiera") uses this.
const EMPTY = '__empty__';

/** Groups options by their group label, keeping the order in which groups first appear. */
const groupOptions = (options: SelectOption[]) => {
  const groups = new Map<string, SelectOption[]>();
  for (const option of options) {
    const key = option.group ?? '';
    groups.set(key, [...(groups.get(key) ?? []), option]);
  }
  return [...groups];
};

/** Native select on phones (the OS picker), ReUI Select on desktop. The server renders the native one. */
export function ResponsiveSelect({
  id,
  value,
  onChange,
  options,
  name,
  placeholder,
  tone = 'light',
  invalid,
  ...aria
}: ResponsiveSelectProps) {
  const desktop = useMediaQuery(DESKTOP_QUERY);
  const groups = groupOptions(options);

  if (!desktop) {
    return (
      <NativeSelect
        id={id}
        name={name}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={invalid || undefined}
        className={nativeTone[tone]}
        {...aria}
      >
        {placeholder && (
          <NativeSelectOption value="" disabled>
            {placeholder}
          </NativeSelectOption>
        )}
        {groups.map(([group, items]) => {
          const rendered = items.map((option) => (
            <NativeSelectOption key={option.value} value={option.value}>
              {option.label}
            </NativeSelectOption>
          ));
          return group ? (
            <NativeSelectOptGroup key={group} label={group}>
              {rendered}
            </NativeSelectOptGroup>
          ) : (
            <Fragment key="">{rendered}</Fragment>
          );
        })}
      </NativeSelect>
    );
  }

  const toItem = (v: string) => (v === '' ? EMPTY : v);
  const hasEmpty = options.some((option) => option.value === '');
  return (
    <>
      <Select
        value={value === '' && !hasEmpty ? '' : toItem(value)}
        onValueChange={(next) => onChange(next === EMPTY ? '' : next)}
      >
        <SelectTrigger
          id={id}
          aria-invalid={invalid || undefined}
          className={triggerTone[tone]}
          {...aria}
        >
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent position="popper">
          {groups.map(([group, items], index) => (
            <Fragment key={group}>
              {index > 0 && <SelectSeparator />}
              <SelectGroup>
                {group && <SelectLabel>{group}</SelectLabel>}
                {items.map((option) => (
                  <SelectItem
                    key={option.value}
                    value={toItem(option.value)}
                    className="min-h-11 py-2"
                  >
                    {option.label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </Fragment>
          ))}
        </SelectContent>
      </Select>
      {name && <input type="hidden" name={name} value={value} />}
    </>
  );
}
