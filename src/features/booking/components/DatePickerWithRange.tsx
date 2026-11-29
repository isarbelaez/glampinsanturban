import * as React from 'react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import type { DateRange } from 'react-day-picker';

import { cn } from '@/lib/utils';
import { Calendar } from '@/components/ui/calendar';
import { isDateBooked, hasOverlap, type CalendarEvent } from '@/utils/calendar';

interface DatePickerWithRangeProps {
  className?: string;
  value?: DateRange;
  onChange?: (date: DateRange | undefined) => void;
  bookedEvents?: CalendarEvent[];
  /** Id of the "Error:" paragraph, linked through aria-describedby. */
  errorId?: string;
  invalid?: boolean;
}

function DateReadout({ label, date }: { label: string; date?: Date }) {
  return (
    <div className="border-border bg-card min-h-12 flex-1 rounded-lg border px-4 py-2">
      <p className="text-muted-foreground text-sm">{label}</p>
      <p className={cn('text-base font-medium', !date && 'text-muted-foreground')}>
        {date ? format(date, "EEE d 'de' MMM, y", { locale: es }) : 'Sin elegir'}
      </p>
    </div>
  );
}

const startOfToday = () => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return today;
};

/** Inline range calendar with arrival and departure readouts. Booked days are struck through. */
export function DatePickerWithRange({
  className,
  value,
  onChange,
  bookedEvents = [],
  errorId,
  invalid,
}: DatePickerWithRangeProps) {
  // Two months side by side on desktop (>= md), one on phones. The server renders two and CSS
  // hides the second below md, so the first paint is right even before (or without) hydration.
  const [wide, setWide] = React.useState(true);
  React.useEffect(() => {
    const query = window.matchMedia('(min-width: 768px)');
    const sync = () => setWide(query.matches);
    sync();
    query.addEventListener('change', sync);
    return () => query.removeEventListener('change', sync);
  }, []);

  return (
    <div
      id="booking-fechas"
      role="group"
      aria-label="Calendario de disponibilidad"
      aria-invalid={invalid || undefined}
      aria-describedby={invalid ? errorId : undefined}
      className={cn('space-y-4', className)}
    >
      <div className="flex flex-col gap-3 sm:flex-row">
        <DateReadout label="Llegada" date={value?.from} />
        <DateReadout label="Salida" date={value?.to} />
      </div>

      <div className="border-border bg-background rounded-lg border p-3 md:p-5">
        <div className="mx-auto max-w-sm md:max-w-none">
          <Calendar
            mode="range"
            defaultMonth={value?.from}
            selected={value}
            onSelect={(range) => {
              if (range?.from && range?.to && hasOverlap(range.from, range.to, bookedEvents)) {
                onChange?.({ from: range.from, to: undefined });
                return;
              }
              onChange?.(range);
            }}
            numberOfMonths={wide ? 2 : 1}
            className="md:[--cell-size:2.25rem] max-md:[&_.rdp-month+.rdp-month]:hidden"
            locale={es}
            modifiers={{ booked: (date) => isDateBooked(date, bookedEvents) }}
            disabled={(date) => date < startOfToday() || isDateBooked(date, bookedEvents)}
          />
        </div>
        <div className="text-muted-foreground mt-4 flex flex-wrap items-center justify-between gap-3 text-sm">
          <span>Los días tachados ya están reservados.</span>
          {value && (
            <button
              type="button"
              onClick={() => onChange?.(undefined)}
              className="text-link focus-visible:ring-ring/40 min-h-11 rounded-md px-3 font-medium underline underline-offset-4 outline-none focus-visible:ring-3"
            >
              Limpiar fechas
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
