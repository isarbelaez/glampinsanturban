import { animate, inView, stagger } from 'motion';

/**
 * Staggered entrance for `[data-reveal-group]` containers: their `[data-reveal]` children fade
 * and rise once, when the group scrolls into view. Motion communicates reading order here.
 * Skipped entirely for users who prefer reduced motion.
 */
function initReveal() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  document.querySelectorAll<HTMLElement>('[data-reveal-group]').forEach((group) => {
    const items = Array.from(group.querySelectorAll<HTMLElement>('[data-reveal]'));
    if (!items.length) return;

    items.forEach((item) => {
      item.style.opacity = '0';
    });

    inView(
      group,
      () => {
        animate(
          items,
          { opacity: [0, 1], y: [28, 0] },
          { duration: 0.7, delay: stagger(0.1), ease: [0.16, 1, 0.3, 1] }
        );
      },
      { amount: 0.15 }
    );
  });
}

initReveal();
