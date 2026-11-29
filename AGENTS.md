# AGENTS.md

## Booking UI invariants

The date picker on `/reservar/` shows **two months side by side on desktop (>= `md`, 768px)** and **one month on mobile**. This has regressed several times; do not ship a booking change without checking it.

How it stays robust (`src/features/booking/components/DatePickerWithRange.tsx`):

- The server (the `BookingIsland` server island) renders two months; CSS (`max-md:[&_.rdp-month+.rdp-month]:hidden`) hides the second below `md`. After hydration a `matchMedia('(min-width: 768px)')` effect switches mobile to one month. Desktop therefore shows two months even if hydration is slow or fails.
- `astro.config.mjs` `vite.optimizeDeps.include` must list every package the React islands import (including `clsx`, `tailwind-merge`, `class-variance-authority`, `radix-ui`). A missing one makes Vite re-optimize on first load (`504 Outdated Optimize Dep`) and the booking island never hydrates in dev.

How to verify (dev server, Playwright, both widths):

1. Load `/reservar/` at 1440x900 and at 390x844, wait for `#booking-plan`.
2. Count visible `[data-slot="calendar"] [role="grid"]`: expect **2** at 1440 and **1** at 390.
3. Expect no console errors (watch for `504 Outdated Optimize Dep` and `Error hydrating`). Repeat once with a cold cache (`astro dev --force`).

Re-check this after any change to booking UI files (`src/features/booking/**`, `src/components/ui/calendar.tsx`), to `vite.optimizeDeps`, or after adding a dependency used by a React island.
