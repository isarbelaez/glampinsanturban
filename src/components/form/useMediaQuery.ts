import { useSyncExternalStore } from 'react';

/** Desktop breakpoint shared by the booking UI (Tailwind `md`). */
export const DESKTOP_QUERY = '(min-width: 768px)';

/**
 * Live result of a media query. The server (and hydration) use `serverValue`, so the first
 * paint matches the server HTML and the real value is applied right after.
 */
export function useMediaQuery(query: string, serverValue = false) {
  return useSyncExternalStore(
    (onChange) => {
      const media = window.matchMedia(query);
      media.addEventListener('change', onChange);
      return () => media.removeEventListener('change', onChange);
    },
    () => window.matchMedia(query).matches,
    () => serverValue
  );
}
