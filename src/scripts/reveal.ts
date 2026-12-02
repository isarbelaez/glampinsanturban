import { animate, inView } from 'motion';

/**
 * Entrance for `[data-reveal]` elements: each fades and rises once, when it scrolls into view.
 * Only elements that start below the fold are hidden, so nothing is invisible at load and a
 * tall section can never stay hidden. Skipped for users who prefer reduced motion.
 */
function initReveal() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  document.querySelectorAll<HTMLElement>('[data-reveal-group]').forEach((group) => {
    const items = Array.from(group.querySelectorAll<HTMLElement>('[data-reveal]'));
    items.forEach((item, index) => {
      if (item.getBoundingClientRect().top <= window.innerHeight) return;
      item.style.opacity = '0';
      inView(
        item,
        () => {
          animate(
            item,
            { opacity: [0, 1], y: [24, 0] },
            { duration: 0.6, delay: (index % 3) * 0.08, ease: [0.16, 1, 0.3, 1] }
          );
        },
        { amount: 'some' }
      );
    });
  });
}

initReveal();
