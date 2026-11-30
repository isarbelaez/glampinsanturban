import { useRef, useState, type RefObject } from 'react';
import { startOfDay } from 'date-fns';
import { es } from 'date-fns/locale';
import type { DateRange } from 'react-day-picker';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverAnchor, PopoverContent } from '@/components/ui/popover';
import { ResponsiveSelect, type SelectOption } from '@/components/form/ResponsiveSelect';
import { GuestPicker } from '@/components/form/GuestPicker';
import { MAX_GUESTS, clampGuests } from '@/components/form/guests';
import { useMediaQuery } from '@/components/form/useMediaQuery';
import { formatTypedDate, parseTypedDate } from '@/features/booking/dates';

interface HeroSearchProps {
  /** The /reservar/ page; the bar is a plain GET form, so it works before (or without) hydration. */
  action: string;
  stayOptions: SelectOption[];
  /** Hostal rooms that take fewer guests than the general limit, by slug. */
  maxGuestsByStay: Record<string, number>;
}

type End = 'from' | 'to';

// Sits on the dark glass bar: light text and the dark color scheme.
const field =
  'h-12 w-full rounded-md border border-white/15 bg-white/10 px-3 text-sm text-white scheme-dark placeholder:text-white/55 aria-invalid:border-destructive focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary';
const label = 'mb-1.5 block text-xs font-medium text-white/75';

const shown = (date?: Date) => (date ? formatTypedDate(date) : '');

export function HeroSearch({ action, stayOptions, maxGuestsByStay }: HeroSearchProps) {
  const [stay, setStay] = useState('');
  const [guests, setGuests] = useState(2);
  const maxGuests = maxGuestsByStay[stay] ?? MAX_GUESTS;

  const [range, setRange] = useState<DateRange | undefined>();
  const [text, setText] = useState<Record<End, string>>({ from: '', to: '' });
  const [editing, setEditing] = useState<End | null>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<End>('from');
  const [month, setMonth] = useState(() => new Date());
  const anchor = useRef<HTMLInputElement | null>(null);
  const inputs = useRef<Record<End, HTMLInputElement | null>>({ from: null, to: null });
  // Phones pick from the calendar only, so the virtual keyboard never covers it. The server
  // renders typeable fields, which keeps the form usable without JavaScript.
  const phone = useMediaQuery('(max-width: 767.98px)');
  const today = startOfDay(new Date());

  const applyRange = (next: DateRange | undefined) => {
    setRange(next);
    setText({ from: shown(next?.from), to: shown(next?.to) });
  };

  const type = (end: End, value: string) => {
    setText((current) => ({ ...current, [end]: value }));
    const date = parseTypedDate(value);
    if (!date || date < today) return;
    if (end === 'from') {
      setRange({ from: date, to: range?.to && range.to > date ? range.to : undefined });
      setMonth(date);
    } else if (range?.from && date > range.from) {
      setRange({ from: range.from, to: date });
    }
  };

  const openAt = (end: End) => {
    anchor.current = inputs.current[end];
    setActive(end);
    if (range?.[end]) setMonth(range[end]);
    setOpen(true);
  };

  const dateField = (end: End, id: string, name: string, title: string) => {
    // Typed text that did not become a valid date of the range is flagged once the visitor leaves.
    const invalid = editing !== end && text[end] !== shown(range?.[end]);
    return (
      <div>
        <label htmlFor={id} className={label}>
          {title}
        </label>
        <input
          ref={(el) => {
            inputs.current[end] = el;
          }}
          id={id}
          name={name}
          type="text"
          inputMode={phone ? 'none' : 'numeric'}
          readOnly={phone}
          autoComplete="off"
          placeholder="dd/mm/aaaa"
          aria-haspopup="dialog"
          aria-expanded={open && active === end}
          aria-invalid={invalid || undefined}
          value={text[end]}
          onChange={(event) => type(end, event.target.value)}
          onFocus={() => {
            setEditing(end);
            openAt(end);
          }}
          onBlur={() => setEditing(null)}
          onClick={() => openAt(end)}
          className={field}
        />
      </div>
    );
  };

  return (
    <form
      action={action}
      method="get"
      aria-label="Buscar disponibilidad"
      className="bg-secondary/70 grid grid-cols-2 items-end gap-4 rounded-lg border border-white/15 p-5 shadow-xl backdrop-blur-md md:p-6 lg:grid-cols-[1.3fr_1fr_1fr_0.8fr_auto]"
    >
      <div className="col-span-2 lg:col-span-1">
        <label htmlFor="hero-alojamiento" className={label}>
          Alojamiento
        </label>
        {/* One choice for any stay: /reservar/ reads a cabin or a hostal room from it. */}
        <ResponsiveSelect
          id="hero-alojamiento"
          name="alojamiento"
          tone="ink"
          value={stay}
          onChange={(next) => {
            setStay(next);
            setGuests((current) => clampGuests(current, maxGuestsByStay[next] ?? MAX_GUESTS));
          }}
          options={stayOptions}
        />
      </div>

      <Popover open={open} onOpenChange={setOpen}>
        <PopoverAnchor virtualRef={anchor as RefObject<HTMLInputElement>} />
        {dateField('from', 'hero-llegada', 'llegada', 'Llegada')}
        {dateField('to', 'hero-salida', 'salida', 'Salida')}
        <PopoverContent
          align="start"
          className="border-border w-auto rounded-xl border p-0 shadow-xl"
          // Keep the caret in the field so desktop visitors can keep typing.
          onOpenAutoFocus={(event) => event.preventDefault()}
          onInteractOutside={(event) => {
            const target = event.target as Node;
            if (target === inputs.current.from || target === inputs.current.to)
              event.preventDefault();
          }}
        >
          {/* Compact cells: the hero popover sits over the photo and must not cover the page. */}
          <Calendar
            className="p-2 [--cell-size:2.125rem]"
            mode="range"
            locale={es}
            min={1}
            disabled={{ before: today }}
            month={month}
            onMonthChange={setMonth}
            selected={range}
            // Stays open after a pick so the range can be adjusted; only a click outside closes it.
            onSelect={applyRange}
          />
        </PopoverContent>
      </Popover>

      <div>
        <label htmlFor="hero-personas" className={label}>
          Personas
        </label>
        <GuestPicker
          id="hero-personas"
          name="personas"
          tone="ink"
          value={guests}
          onChange={setGuests}
          max={maxGuests}
          typeable={false}
        />
      </div>
      <button
        type="submit"
        className="bg-primary text-primary-foreground hover:bg-primary/85 col-span-2 h-12 rounded-md px-7 text-sm font-semibold whitespace-nowrap transition-colors lg:col-span-1"
      >
        Ver disponibilidad
      </button>
    </form>
  );
}
