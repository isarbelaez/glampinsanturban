# Hero parallax (2.5D layers)

Objective: scroll-driven 2.5D parallax "turn" on the home hero, inspired by the start of `temp/gemini_generated_video_957154e7.mp4`, light on mobile.
Branch: `feat/hero-parallax` (from `develop`). Delivery: work-unit commits on the branch, merge decision is the user's. Test runner: Vitest (`pnpm test`), visual checks with Playwright screenshots.

## Specs

- S1. Parallax "solamente el giro", taken from "solamente el inicio del video, que es donde importa. El resto es como una página diferente."
- S2. Layer cut: "hacer un corte en lo que es la vegetación, en las piedras, en el fondo, en la cabaña, para hacer un efecto parallax un poco más bonito."
- S3. Architecture chosen by the user: "Capas 2.5D (Recomendado)": portada split into layers (sky/mountains, cabin, vegetation, stones) driven by `motion` `scroll()`; on mobile fewer layers or less movement.
- S4. "No reinvente la rueda, usa la librería que ya existen para esto."
- S5. "Evitar la carga y la optimización ... optimizar toda la página para poder que no cargue tanto el móvil. O mirar qué efectos se pueden disminuir en móvil para que todos los móviles carguen igual."
- S6. Keep the design system (DESIGN.md); the "no parallax" rule is changed for this hero only, with `prefers-reduced-motion` turning it off.

## Tasks

- [x] T1 (S2) Generate layers from `portada` with a depth map (Depth Anything V2 small, ONNX) into alpha WebP layers. Route: inline.
- [x] T2 (S1, S3, S4, S6) Hero layered markup + `motion` `scroll()` animation, reduced motion and mobile tiers. Route: inline.
- [x] T3 (S5) Mobile performance pass: layer weights, preload, what is disabled on small or low-power devices; measure. Route: inline.
- [x] T4 (S6) DESIGN.md motion rule update.

## Log

- L1 (2026-11-29, user, verbatim): "En temp analiza este video gemini_generated_video_957154e7.mp4 Me gustaría agregarle un diseño o una animación de parallax, solamente el giro. Para eso, quiero que analices frame a frame, solamente el inicio del video, que es donde importa. El resto es como una página diferente. Revisar si de pronto hacer un corte en lo que es la vegetación, en las piedras, en el fondo, en la cabaña, para hacer un efecto parallax un poco más bonito. Eso es como una idea. Pues como es una idea, puedes crear una rama, pero primero terminemos de ajustar lo necesario. Quiero que reinventes, busca alguna arquitectura, un diseño nuevo que podamos usar para poder crear este pequeño diseño. De Parallax. Y no reinvente la rueda, usa la librería que ya existen para esto. Y evitar la carga y la optimización. Tienes que leer muy bien la documentación para optimizar toda la página para poder que no cargue tanto el móvil. O mirar qué efectos se pueden disminuir en móvil para que todos los móviles carguen igual. /find-skills ¿Puedes ayudarte con skill para buscar cómo hacer esos parallax o cómo mejorarlo? Y mejorar el rendimiento. Y hacerlo adecuadamente."
- L2 Video analysis: 2.5-4.0 s the camera orbits the cabin (sun moves left, cabin turns frontal), hero text and bar fade, stone wall rises faster than background. From ~4.2 s a different page starts (ignored). Video is 1280x720, UI baked into early frames.
- L3 Skills: best match `greensock/gsap-skills@gsap-scrolltrigger` (96.7K installs). Not adopted: `motion` v14 is already installed and its `scroll()` uses native ScrollTimeline when available (off main thread).
- L4 User chose "Capas 2.5D (Recomendado)".
- L5 T1: Depth Anything V2 small (ONNX, CPU) depth map; cuts at 0.2 / 0.55 / 0.8 give fondo, cabana, vegetacion, piedras with inpainted backs. scripts/hero-layers.py reproduces the PNGs byte for byte. WebP: desktop 317 KB (4 layers), mobile 147 KB (was a single 250 KB photo).
- L6 T2: motion scroll()+animate(), same transform function list at both ends (from "none" Motion interpolated scale to ~0.55, bug found in screenshots). Gotcha: overflow-hidden ancestors become the ViewTimeline scroll container and freeze progress; overflow-clip fixes it. Phones: half travel, no rotateY, progress over the photo block. Reduced motion and save-data: static.
- L7 T3 measured on the static build (Playwright, 390x844 at 3x and 1440x900): mobile first load 2556 KB -> 938 KB, desktop first load 5827 KB -> 1670 KB, mobile full scroll 7923 KB -> 3767 KB. Causes fixed: vibra.png 2.2 MB photo as PNG (now vibra-habitacion.webp 121 KB; the unrelated old vibra.webp kept), logo.png 316 KB -> 18 KB, card carousels loaded all slides (now only the first until hover, touch or focus), photos re-encoded by scripts/optimize-images.mjs. Left for the user: the map island (1 MB JS + 478 KB worker on scroll) could become a static image with a load button.
- L8 Checks: 38 tests pass, lint 0 errors (1 pre-existing warning), no console errors desktop and mobile, carousel dots still switch photos. DESIGN.md prettier warning is pre-existing.
