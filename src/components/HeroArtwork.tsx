import { useEffect, useState } from 'react';
import { HERO_ALT } from '../lib/constants';

interface HeroArtworkProps {
  compact?: boolean;
  disableInteractive?: boolean;
}

export function HeroArtwork({ compact = false, disableInteractive = false }: HeroArtworkProps) {
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);

    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (reducedMotion || disableInteractive) {
      setOffset({ x: 0, y: 0 });
      return;
    }

    const handleMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 2; // -1 to 1
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      // Max 12px subtle parallax toward the mouse
      setOffset({
        x: Math.max(-12, Math.min(12, nx * 12)),
        y: Math.max(-12, Math.min(12, ny * 12)),
      });
    };

    window.addEventListener('pointermove', handleMove, { passive: true });
    return () => window.removeEventListener('pointermove', handleMove);
  }, [reducedMotion, disableInteractive]);

  return (
    <div
      className={`relative flex items-center justify-center select-none pointer-events-none ${
        compact ? 'w-full max-w-[260px]' : 'w-full max-w-[540px] xl:max-w-[590px]'
      }`}
    >
      {/* Faint --mist radial glow behind the moon */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 50% 34%, rgba(176, 188, 228, 0.16) 0%, rgba(49, 63, 126, 0.08) 36%, transparent 68%)',
        }}
      />

      {/* Parallax wrapper */}
      <div
        className="relative w-full transition-transform duration-300 ease-out"
        style={{
          transform:
            reducedMotion || disableInteractive
              ? 'none'
              : `translate3d(${offset.x.toFixed(2)}px, ${offset.y.toFixed(2)}px, 0)`,
        }}
      >
        {/* Slow float wrapper */}
        <div className={reducedMotion ? '' : 'motion-float animate-hero-float'}>
          <picture>
            <source
              type="image/webp"
              srcSet="/assets/hero-700.webp 700w, /assets/hero.webp 1334w"
              sizes="(max-width: 768px) 70vw, 540px"
            />
            <img
              src="/assets/hero.png"
              srcSet="/assets/hero-700.png 700w, /assets/hero.png 1334w"
              sizes="(max-width: 768px) 70vw, 540px"
              alt={HERO_ALT}
              width={1334}
              height={1638}
              decoding="async"
              className="w-full h-auto block"
            />
          </picture>
        </div>
      </div>
    </div>
  );
}

