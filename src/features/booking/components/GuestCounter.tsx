import React from 'react';
import { Minus, Plus } from 'lucide-react';
import { cn } from '@/lib/utils';
import { controlClass } from './fieldStyles';

interface GuestCounterProps {
  value: number;
  onChange: (value: number) => void;
  error?: boolean;
  id?: string;
}

const MIN = 1;
const MAX = 10;

const stepButton =
  'border-border bg-card text-foreground hover:bg-muted focus-visible:ring-ring/40 flex size-12 shrink-0 items-center justify-center rounded-lg border transition-colors outline-none focus-visible:ring-3 disabled:opacity-50';

export function GuestCounter({ value, onChange, error, id }: GuestCounterProps) {
  const clamp = (n: number) => Math.min(MAX, Math.max(MIN, n));
  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        aria-label="Una persona menos"
        className={stepButton}
        disabled={value <= MIN}
        onClick={() => onChange(clamp(value - 1))}
      >
        <Minus size={18} aria-hidden="true" />
      </button>
      <input
        id={id}
        type="number"
        inputMode="numeric"
        aria-invalid={error || undefined}
        aria-describedby={error && id ? `${id}-error` : undefined}
        value={value}
        onChange={(e) => onChange(parseInt(e.target.value) || 0)}
        min={MIN}
        max={MAX}
        className={cn(controlClass(error, 'text-center [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none'))}
      />
      <button
        type="button"
        aria-label="Una persona más"
        className={stepButton}
        disabled={value >= MAX}
        onClick={() => onChange(clamp(value + 1))}
      >
        <Plus size={18} aria-hidden="true" />
      </button>
    </div>
  );
}
