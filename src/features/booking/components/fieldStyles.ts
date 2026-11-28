import { cn } from '@/lib/utils';

/** Shared look of every text-like control: 48 px tall, 16 px radius, token colors. */
export const controlClass = (error?: boolean, extra?: string) =>
  cn(
    'border-border bg-card text-foreground placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/40 h-12 w-full rounded-lg border px-4 text-base transition-colors outline-none focus-visible:ring-3',
    error && 'border-destructive',
    extra
  );

/** Primary action look (12 px radius, ink text on teal). */
export const primaryButtonClass =
  'bg-primary text-primary-foreground hover:bg-primary/90 focus-visible:ring-ring/50 inline-flex h-12 w-full items-center justify-center rounded-md px-6 text-base font-semibold transition-colors outline-none focus-visible:ring-3 disabled:opacity-70';
