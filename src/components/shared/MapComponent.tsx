import { Map, MapMarker, MarkerContent, useMap } from '@/components/ui/map';
import { AnimatedRouteLayer } from '@/components/map/AnimatedRouteLayer';
import { useInViewAnimation } from '@/hooks/useInViewAnimation';
import { GLAMPING_COORDS, BUCARAMANGA_COORDS } from '@/lib/route';
import { cn } from '@/lib/utils';
import { useEffect } from 'react';

/** Keeps origin and destination framed at any container size. */
function FitRoute() {
  const { map, isLoaded } = useMap();

  useEffect(() => {
    if (!map || !isLoaded) return;

    const fit = () =>
      map.fitBounds([BUCARAMANGA_COORDS, GLAMPING_COORDS], {
        padding: { top: 56, bottom: 56, left: 56, right: 56 },
        bearing: 0,
        pitch: 0,
        duration: 0,
        maxZoom: 11,
      });

    fit();
    map.on('resize', fit);
    return () => {
      map.off('resize', fit);
    };
  }, [map, isLoaded]);

  return null;
}

function MarkerLabel({ children, side }: { children: string; side: 'right' | 'left' | 'bottom' }) {
  return (
    <span
      className={cn(
        'bg-card text-foreground border-border pointer-events-none absolute rounded-md border px-2 py-0.5 text-xs font-semibold whitespace-nowrap shadow-sm',
        side !== 'bottom' && 'top-1/2 -translate-y-1/2',
        side === 'right' && 'left-full ml-2',
        side === 'left' && 'right-full mr-2',
        side === 'bottom' && 'top-full left-1/2 mt-2 -translate-x-1/2 translate-y-0'
      )}
    >
      {children}
    </span>
  );
}

export function MapComponent({ className }: { className?: string }) {
  const { ref, hasTriggered } = useInViewAnimation(0.3);

  return (
    <div ref={ref} className={cn('h-full w-full', className)}>
      <Map
        center={[(BUCARAMANGA_COORDS[0] + GLAMPING_COORDS[0]) / 2, 7.17]}
        zoom={10}
        minZoom={8}
        maxZoom={12}
        maxBounds={[
          [-74.5, 5.5],
          [-71.5, 8.5],
        ]}
        cooperativeGestures
        className="h-full w-full"
      >
        <FitRoute />
        <AnimatedRouteLayer animate={hasTriggered} />

        <MapMarker longitude={BUCARAMANGA_COORDS[0]} latitude={BUCARAMANGA_COORDS[1]}>
          <MarkerContent>
            <div className="relative">
              <span className="border-card bg-secondary block size-3.5 rounded-full border-2 shadow-sm" />
              <MarkerLabel side="bottom">Bucaramanga</MarkerLabel>
            </div>
          </MarkerContent>
        </MapMarker>

        <MapMarker longitude={GLAMPING_COORDS[0]} latitude={GLAMPING_COORDS[1]}>
          <MarkerContent>
            <div className="relative">
              <span className="border-card bg-primary block size-5 rounded-full border-[3px] shadow-md" />
              <MarkerLabel side="left">Glamping Santurbán</MarkerLabel>
            </div>
          </MarkerContent>
        </MapMarker>
      </Map>
    </div>
  );
}
