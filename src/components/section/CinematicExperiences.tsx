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
  const [soundOn, setSoundOn] = useState(false);
  // Only the video under the pointer (or with keyboard focus) is audible, and only if sound is on.
  const [activeId, setActiveId] = useState<string | null>(null);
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

  useEffect(() => {
    videoRefs.current.forEach((video, index) => {
      if (video) video.muted = !(soundOn && activeId === experiences[index].id);
    });
  }, [soundOn, activeId]);

  return (
    <div data-reveal-group>
      <div className="mb-6 flex justify-end" data-reveal>
        <button
          type="button"
          onClick={() => setSoundOn((value) => !value)}
          aria-pressed={soundOn}
          className="bg-muted text-foreground hover:bg-border focus-visible:outline-ring inline-flex h-11 items-center gap-2 rounded-md px-4 text-sm font-semibold transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2"
        >
          {!soundOn ? (
            <VolumeX size={20} aria-hidden="true" />
          ) : (
            <Volume2 size={20} aria-hidden="true" />
          )}
          {!soundOn ? 'Activar sonido' : 'Silenciar'}
        </button>
      </div>

      <ul className="grid gap-4 md:grid-cols-6 md:gap-6">
        {experiences.map((exp, index) => (
          <li
            key={exp.id}
            data-reveal
            tabIndex={0}
            onMouseEnter={() => setActiveId(exp.id)}
            onMouseLeave={() => setActiveId(null)}
            onFocus={() => setActiveId(exp.id)}
            onBlur={() => setActiveId(null)}
            onPointerDown={() => setActiveId(exp.id)}
            className={`bg-secondary focus-visible:outline-ring relative aspect-[4/3] overflow-hidden rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 md:aspect-auto md:h-96 ${exp.layout}`}
          >
            <video
              ref={(el) => {
                videoRefs.current[index] = el;
              }}
              src={`${asset(exp.video)}#t=0.1`}
              aria-label={exp.title}
              muted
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
