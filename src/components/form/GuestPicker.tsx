import { ChevronDown, Users } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import {
  NumberField,
  NumberFieldDecrement,
  NumberFieldGroup,
  NumberFieldIncrement,
  NumberFieldInput,
} from '@/components/reui/number-field';
import type { FieldTone } from './ResponsiveSelect';
import { MAX_GUESTS, MIN_GUESTS, capTypedGuests, clampGuests, guestsLabel } from './guests';

interface GuestPickerProps {
  id: string;
  value: number;
  onChange: (value: number) => void;
  /** Upper limit, for rooms that take fewer guests than the general maximum. */
  max?: number;
  /** Submitted with a plain form (GET). */
  name?: string;
  tone?: FieldTone;
  invalid?: boolean;
  /** false: the count changes only with −/+ (no keyboard entry). */
  typeable?: boolean;
  'aria-describedby'?: string;
}

const triggerTone: Record<FieldTone, string> = {
  light:
    'border-border bg-card text-foreground focus-visible:border-ring focus-visible:ring-ring/40 rounded-lg px-4 text-base',
  ink: 'rounded-md border-white/15 bg-white/10 px-3 text-sm text-white focus-visible:ring-primary/60',
};

/** Field that shows "N personas" and opens a −/+ counter. */
export function GuestPicker({
  id,
  value,
  onChange,
  max = MAX_GUESTS,
  name,
  tone = 'light',
  invalid,
  typeable = true,
  ...aria
}: GuestPickerProps) {
  const shown = value || MIN_GUESTS;
  return (
    <>
      <Popover>
        <PopoverTrigger
          id={id}
          type="button"
          aria-invalid={invalid || undefined}
          className={cn(
            'aria-invalid:border-destructive flex h-12 w-full items-center justify-between gap-2 border text-left transition-colors outline-none focus-visible:ring-3',
            triggerTone[tone]
          )}
          {...aria}
        >
          {guestsLabel(shown)}
          <ChevronDown aria-hidden="true" className="size-4 shrink-0 opacity-80" />
        </PopoverTrigger>
        <PopoverContent
          align="start"
          // Focus the panel, not the count field, so opening never selects or edits the number.
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            (event.currentTarget as HTMLElement).focus();
          }}
          // As wide as the field, never narrower than the row, never wider than the screen.
          className="border-border w-[max(var(--radix-popover-trigger-width),17rem)] max-w-[calc(100vw-2rem)] rounded-xl border shadow-xl"
        >
          <div className="flex items-center gap-3">
            <Users aria-hidden="true" className="text-muted-foreground size-5 shrink-0" />
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="text-foreground font-medium">Personas</span>
              <span className="text-muted-foreground text-xs">
                {max < MAX_GUESTS ? `Máximo ${max} para esta estadía` : 'Adultos y niños'}
              </span>
            </div>
            <NumberField
              className="w-28 shrink-0"
              size="lg"
              min={MIN_GUESTS}
              max={max}
              value={value || null}
              onValueChange={(next) => onChange(capTypedGuests(next, max))}
            >
              <NumberFieldGroup>
                <NumberFieldDecrement aria-label="Una persona menos" />
                <NumberFieldInput
                  aria-label="Número de personas"
                  // Base UI reads readOnly from the root, which would also lock −/+; block typing here instead.
                  inputMode={typeable ? 'numeric' : 'none'}
                  onBeforeInput={typeable ? undefined : (event) => event.preventDefault()}
                  className={cn(!typeable && 'cursor-default caret-transparent select-none')}
                  onBlur={() => onChange(clampGuests(value, max))}
                />
                <NumberFieldIncrement aria-label="Una persona más" />
              </NumberFieldGroup>
            </NumberField>
          </div>
        </PopoverContent>
      </Popover>
      {name && <input type="hidden" name={name} value={shown} />}
    </>
  );
}
