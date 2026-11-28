import { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { asset } from '../../utils/assets';

/**
 * Asymmetric grid of looping video cards. A video plays only while it is mostly in view
 * (and never under prefers-reduced-motion), so only the visible ones decode.
 * Titles use the real service names from the site; confirm the video-to-title mapping with the client.
 */
const experiences = [
  {
    id: 'fogatas',
    title: 'Fogatas',
    video: '/images/Videos/videouno.mp4',
    layout: 'md:col-span-4',
  },
  {
    id: 'malla',
    title: 'Malla Catamarán',
    video: '/images/Videos/videodos.mp4',
    layout: 'md:col-span-2',
  },
  {
    id: 'animales',
    title: 'Animalitos',
    video: '/images/Videos/videotres.mp4',
    layout: 'md:col-span-2',
  },
  {
    id: 'gastronomia',
    title: 'Gastronomía',
    video: '/images/Videos/videocuatro.mp4',
    layout: 'md:col-span-4',
  },
];

export function CinematicExperiences() {
  const [muted, setMuted] = useState(true);
  const videoRefs = useRef<Array<HTMLVideoElement | null>>([]);

  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const video = entry.target as HTMLVideoElement;
          if (entry.isIntersecting) video.play().catch(() => {});
          else video.pause();
        });
      },
      { threshold: 0.6 }
    );
    videoRefs.current.forEach((video) => video && observer.observe(video));
    return () => observer.disconnect();
  }, []);

  return (
    <div data-reveal-group>
      <div className="mb-6 flex justify-end" data-reveal>
        <button
          type="button"
          onClick={() => setMuted((value) => !value)}
          aria-pressed={!muted}
          className="bg-muted text-foreground hover:bg-border focus-visible:outline-ring inline-flex h-11 items-center gap-2 rounded-md px-4 text-sm font-semibold transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2"
        >
          {muted ? (
            <VolumeX size={20} aria-hidden="true" />
          ) : (
            <Volume2 size={20} aria-hidden="true" />
          )}
          {muted ? 'Activar sonido' : 'Silenciar'}
        </button>
      </div>

      <ul className="grid gap-4 md:grid-cols-6 md:gap-6">
        {experiences.map((exp, index) => (
          <li
            key={exp.id}
            data-reveal
            className={`bg-secondary relative aspect-[4/3] overflow-hidden rounded-lg md:aspect-auto md:h-96 ${exp.layout}`}
          >
            <video
              ref={(el) => {
                videoRefs.current[index] = el;
              }}
              src={`${asset(exp.video)}#t=0.1`}
              aria-label={exp.title}
              muted={muted}
              loop
              playsInline
              preload="metadata"
              width={1280}
              height={720}
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div
              aria-hidden="true"
              className="from-secondary/80 pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t to-transparent"
            />
            <h3 className="font-display absolute bottom-5 left-5 text-2xl font-semibold text-white">
              {exp.title}
            </h3>
          </li>
        ))}
      </ul>
    </div>
  );
}
