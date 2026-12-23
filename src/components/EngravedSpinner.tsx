import { useEffect, useState } from 'react';

const STATUS_STEPS = [
  'Reading document',
  'Splitting into chunks',
  'Scoring chunks',
  'Preparing verdict',
] as const;

export function EngravedSpinner() {
  const [stepIndex, setStepIndex] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setStepIndex((prev) => (prev + 1) % STATUS_STEPS.length);
    }, 600);
    return () => window.clearInterval(id);
  }, []);

  const rayCount = 24;
  const rays = Array.from({ length: rayCount }, (_, i) => i * (360 / rayCount));

  return (
    <div
      className="flex flex-col items-center justify-center py-12 px-4 text-center"
      role="status"
      aria-live="polite"
    >
      <div className="relative w-32 h-32 mb-6 flex items-center justify-center">
        {/* Radial mist glow */}
        <div
          className="absolute inset-0 rounded-full opacity-40 blur-xl"
          style={{
            background:
              'radial-gradient(circle, rgba(176,188,228,0.28) 0%, rgba(49,63,126,0.12) 55%, transparent 75%)',
          }}
        />

        {/* Outer rotating engraved radial rays */}
        <svg
          viewBox="0 0 120 120"
          className="w-full h-full text-mist motion-spin animate-ray-spin"
          fill="none"
          aria-hidden="true"
        >
          <circle cx="60" cy="60" r="54" stroke="currentColor" strokeOpacity="0.25" strokeWidth="0.75" />
          {rays.map((deg) => (
            <line
              key={deg}
              x1="60"
              y1="6"
              x2="60"
              y2={deg % 30 === 0 ? '18' : '13'}
              stroke="currentColor"
              strokeWidth={deg % 30 === 0 ? '1.35' : '0.8'}
              strokeOpacity={deg % 30 === 0 ? '0.85' : '0.45'}
              transform={`rotate(${deg} 60 60)`}
            />
          ))}
        </svg>

        {/* Inner counter-rotating engraved dial */}
        <svg
          viewBox="0 0 120 120"
          className="absolute inset-0 w-full h-full text-lavender motion-spin-reverse animate-ray-spin-reverse"
          fill="none"
          aria-hidden="true"
        >
          <circle
            cx="60"
            cy="60"
            r="34"
            stroke="currentColor"
            strokeWidth="1"
            strokeDasharray="3 5"
            strokeOpacity="0.65"
          />
          <circle cx="60" cy="60" r="22" stroke="currentColor" strokeWidth="1" strokeOpacity="0.85" />
          <polygon
            points="60,29 64,56 91,60 64,64 60,91 56,64 29,60 56,56"
            stroke="currentColor"
            strokeWidth="0.9"
            strokeOpacity="0.65"
          />
        </svg>

        {/* Moon core */}
        <div className="absolute w-5 h-5 rounded-full border border-white/80 bg-cobalt/40 shadow-mist-glow-sm" />
      </div>

      <p className="font-display text-lg tracking-wider text-white uppercase">
        {STATUS_STEPS[stepIndex]}
      </p>
      <p className="mt-2 text-xs font-mono tracking-widest text-periwinkle uppercase">
        Step {stepIndex + 1} of {STATUS_STEPS.length}
      </p>

      {/* Stepped hairline progress indicator */}
      <div className="mt-5 w-56 h-1 bg-indigo/60 rounded-full overflow-hidden">
        <div
          className="h-full bg-mist transition-all duration-500 ease-out"
          style={{ width: `${((stepIndex + 1) / STATUS_STEPS.length) * 100}%` }}
        />
      </div>
    </div>
  );
}

