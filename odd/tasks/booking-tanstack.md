# Booking form on TanStack Form + Query

Objective: booking form on TanStack Form with Zod schemas, availability through TanStack Query, junk removed, Astro side cleaned; close the calendar token leak and the open proxy found on the way.
Branch: `feat/booking-tanstack` (from `develop`). Delivery: work-unit commits, merge is the user's call. Test runner: Vitest (`pnpm test`), browser checks with Playwright.

## Specs

- S1. "Hay un bug puedo modificar manualmente el input de personas cuando esta selecionado un hostal y me permite poner mas que el limite deberia ir por si solo hasta un maximo y si supera se pone el maximo ejemplo el maximo configurado es 6 pero ponene 9 se mueve a 6."
- S2. "Y debes /refactor para que en los formularios uses /tanstack-form y /tanstack-query con /zod y shcemas bien indicados y bien marcados eliminar codigo basura y haz un /astro refactor de esto"
- S3. Calendar URL: user chose "Variable de entorno (Recomendado)": `CALENDAR_ICS_URL` as a server secret (astro:env), never sent to the browser; `/api/availability` stops accepting arbitrary URLs. User sets it in Vercel (Production and Preview).
- S4. Refactor keeps behavior: same fields, rules, messages, prefill, estimate, WhatsApp message and redirect.

## Tasks

- [x] T0 (S1) Guest counter snaps typed values to the room maximum. Commit 775cf17. Route: inline.
- [x] T1 (S3) Server-only calendar source from env, `/api/availability` without `url`, drop unused `icsUrl`. Risk: item 2 (secret, open proxy). Commit 1b922f8. Route: inline.
- [x] T2 (S2) Dependencies: add `@tanstack/react-form`, `@tanstack/react-query`; remove `react-hook-form`, `@hookform/resolvers`. Risk: item 5. Commit 1b922f8. Route: inline.
- [x] T3 (S2, S4) Booking form on TanStack Form with the Zod schema; availability on TanStack Query (initial server data, 2 min refresh). Commit 1b922f8. Route: inline.
- [x] T4 (S2, S4) Extract the WhatsApp message builder (tested) and one WhatsApp number constant; Astro island cleanup. Commits 1b922f8 (message), caac41f (number). Route: inline.

## Log

- L1 (2026-11-29, user, verbatim): see S1 and S2.
- L2 Found: private ICS URL (with token) in `BookingForm.tsx` (client island) and `plans.ts` (`icsUrl`, unused); `/api/availability?url=` fetches any URL (open proxy). WhatsApp number repeated in 6 places.
- L3 User chose env var for the calendar URL.
- L4 RED/GREEN: calendar-server.test (3) failed before parseIcsEvents existed; schema dates tests (2 of 4) failed on the old schema (nested path, English message); message.test failed before message.ts. Suite: 54 passing.
- L5 Browser (Playwright, dev): empty submit shows 4 Spanish errors; Frailejon typed 9 -> 6; switch to Vibra -> 4 (max 4); glamping order Plan | Cabaña | Personas; full glamping request shows success and opens the same WhatsApp text as before. No console errors.
- L6 Security proof: /api/availability ignores ?url=; built dist/client has no 'private-48ed' or 'basic.ics' (develop had it in BookingForm). Calendar returns [] because its 2 stays ended in May 2026 (30-day window), same as before; no 'CALENDAR_ICS_URL is not set' warning, so the env is read.
- L7 Pending for the user: set CALENDAR_ICS_URL in Vercel (Production + Preview) before deploying; regenerate the secret address in Google Calendar, since the old one is in git history. Pre-existing: src/components/ui/calendar.tsx has a TS error (react-day-picker types), DESIGN.md prettier warning.
