# DESIGN.md: Sistema Páramo

Source of truth for the Glamping Santurbán redesign. Visual reference (12 boards, desktop and mobile):
https://claude.ai/artifact/Jv9Rm1vHDa6uvNFEzdCmpD

Every UI change follows this file. If the code and this file disagree, fix the code or update this file in the same commit.

## Direction

Calm, photo-led, trust-first booking site for a glamping in the Santurbán páramo. Light sand ground with dark ink blocks for rhythm. One accent. Sober motion.

Decisions (user interview, 2026-11-28): palette Páramo, geometric sans type, full-bleed hero with booking bar, light theme with dark blocks, all pages, sober motion, nav transparent then solid, soft 16 px shapes.

## Tokens (defined in `src/styles/global.css`)

| Role                    | Token              | Value                                                    |
| ----------------------- | ------------------ | -------------------------------------------------------- |
| Ground                  | `background`       | sand `#F5F1EA`                                           |
| Text                    | `foreground`       | ink `#0E1A2B`                                            |
| Card                    | `card`             | `#FFFFFF`                                                |
| Accent (buttons, focus) | `primary`          | teal `#2BA3C4`, text on it is ink (`primary-foreground`) |
| Accent text on sand     | `link`             | `#176C86`                                                |
| Dark block              | `secondary`        | ink, text `secondary-foreground` sand                    |
| Band, fields            | `muted`            | `#EAE4D9`                                                |
| Support text            | `muted-foreground` | `#5B6572`                                                |
| Lines                   | `border`           | `#DDD6C8`                                                |
| Success only            | `success`          | `#4F7A5A`                                                |
| Error only              | `destructive`      | `#B3382C`                                                |

Rules:

- One accent: teal. Never white text on teal (contrast). Use `text-primary-foreground`.
- Teal as text on sand fails AA: use `text-link`.
- No pure white page backgrounds. White is for cards only.
- No hard-coded hex or `text-white` on `bg-primary`. Use tokens. `text-white` is allowed only over photos with a scrim.

## Type

- Display: Outfit (`font-display`), weight 600, tracking `-0.02em`, `text-balance`.
- Body and UI: Geist (`font-sans`), 16 to 18 px, max 65 characters per line.
- Sizes: page title `text-4xl md:text-6xl`, section title `text-3xl md:text-5xl`, card title `text-2xl`, body `text-base md:text-lg`.
- No all-caps wide-tracking headings. No second display family. Prices use `font-display`, always with the unit ("por noche").

## Shape and spacing

- Radius scale: 8 (chips), 12 (buttons, `rounded-md`), 16 (cards, images, inputs, `rounded-lg`). `rounded-full` only for icon buttons and the logo.
- Section rhythm: `py-20 md:py-28`. Container `container mx-auto px-5 md:px-8`.
- Use `Section` (`src/components/layout/Section.astro`) with `tone` sand, muted, card or ink.

## Shared components (use these, do not hand-roll)

- `LinkButton` (`src/components/ui/LinkButton.astro`): variants primary, dark, outline, outline-light. One primary per view.
- `SectionHeading` (`src/components/ui/SectionHeading.astro`): title and optional intro. No eyebrows by default.
- `Section` for page bands.
- `PlanCard`, `PriceMatrix`, `CabinChooser`, `PhotoStrip` for cabin and plan content.
- React forms: `SelectField`, `BookingFormField`, `GuestCounter`, `DatePickerWithRange`.
- Prices: `formatCop` and helpers in `src/lib/pricing.ts`. Never format money by hand.

## Navigation and hero

- Nav order: Cabañas, Hostal, Planes, Experiencias, Ubicación, Nosotros (stays first; the logo links home, no "Inicio"). The current page gets `aria-current="page"`.
- Navbar 72 px. `overHero` pages (home, cabin) start transparent and turn solid after the hero through an IntersectionObserver. Other pages are solid. One "Reservar" action.
- Home hero: full-bleed photo with the cabin on the right and the headline on the left (left and bottom ink scrims, never over the cabin), short headline (max 2 lines), one sentence, and the availability bar (cabin, arrival, departure, guests) as dark glass over the bottom of the photo, submitting to `/reservar/`. Mobile: the photo is its own block and the text and bar sit below it on ink.
- Floating WhatsApp button on every page.

## Page structure

- Home: hero + bar, "Elige tu cabaña" (ink block, asymmetric cards + price matrix), plans, then the Hostal band (full-width `Section tone="muted"`, intro + shared spaces on the left, room cards at equal height on the right), how to get there, testimonials, closing ink band, footer.
- Cabin: breadcrumb, split hero, photo grid, plans with this cabin's price, other cabin link, closing band.
- Plan: gallery, includes, sticky price panel listing both cabins, other plans.
- Reservar: form in three fieldsets (stay, dates, data) + sticky summary (nights, total, 50% deposit). Mobile: sticky bottom bar. Date picker: 2 months side by side on desktop (>= md), 1 on mobile (see `AGENTS.md`, Booking UI invariants).
- Interior pages (experiencias, nosotros, blog, 404): same shell, solid nav.

## Reference rules (from the 3 Instagram design references, 2026-11-28)

Private study of owner-authorized posts DeiNg0Hs8LP (cards), DevGBrBMeYd (tables), De0PRNBIDrm (choices). No media committed.

Cards (plans, cabins):

- Never a flat list of 9 loose lines. Group into at most 5 lines: title (large, bold), muted subtitle, one line of key facts, price block, one action.
- Price is the decision: big price with the unit, small secondary rate line (hostal rooms: "Desde" the smallest party, the party in the unit, "Hasta N personas" as the rate line, from `getRoomRate`), one reassurance line (for example free cancellation) in success color.
- Photo on top with carousel dots (Embla Carousel), 16 px radius, soft shadow, one primary button. Button text never wraps (`whitespace-nowrap`, full width on mobile).

Tables (price matrix):

- Stop boxing every cell. No grid of borders. Separate with whitespace and a single hairline between rows at most.
- Label muted on the left, value bold on the right, numbers aligned. Highlight the best value. On mobile each row becomes a card.

Choices (Hick's law):

- Fewer visible options. Show the 3 most chosen, hide the rest behind one "Ver todos". Same for nav and filters. Primary action stands out, the rest are quiet.

Galleries:

- One library everywhere: PhotoSwipe (click to open, zoom, swipe, keyboard, captions). Never hand-rolled lightboxes.

WhatsApp button uses the WhatsApp green `#25D366` (explicit client request), the only exception to the one-accent rule.

## Motion

- Sober. Staggered reveal on scroll through `src/scripts/reveal.ts` (`data-reveal-group`, `data-reveal`), 200 ms hovers, shared photo transition between cabin card and cabin page (`view-transition-name`).
- Animate only `transform` and `opacity`. Everything off under `prefers-reduced-motion`.
- No infinite loops, no `window` scroll listeners. Parallax only in the home hero: the photo is split by depth into 4 layers (`scripts/hero-layers.py`, `public/images/hero/`) driven by `motion` `scroll()` + `animate()` on transform only (native ScrollTimeline where available). Phones get half the travel and no perspective turn; reduced motion and data saver turn it off. Use `overflow-clip`, not `overflow-hidden`, on its ancestors: a hidden overflow becomes the scroll container and freezes the timeline.

## Accessibility and performance

- Real `button`, `a`, `label` + control. Visible focus. Touch targets at least 44 px.
- Contrast AA everywhere. Errors start with "Error:" and are linked with `aria-describedby`.
- Hero layers: back two `fetchpriority="high"`, phones get the 1600 px `-m` files through `<picture>`. Other images lazy with width and height. Card carousels load only the first photo; the rest load on hover, touch or focus.
- Run `node scripts/optimize-images.mjs` after adding photos (caps the long side at 1600 px, re-encodes in place).
- Follow `modern-web-guidance` guides for each web capability.

## Content rules

- Spanish for visible copy, English for code and comments.
- No invented content: unknown facts stay as `[PLACEHOLDER]` until the client provides them (testimonials, Nosotros story, route, social links).
- Plan contents follow the client price lists. Laguna has no dinner. Noche de Pareja includes dinner. Páramo is lunch only, Monday to Thursday, per couple.

## Changing the system

1. Update the artifact boards first.
2. Update this file.
3. Update tokens in `global.css` and shared components.
4. Pages only consume tokens and shared components.
