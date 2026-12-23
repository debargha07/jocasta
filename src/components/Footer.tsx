import { Link, useLocation, useNavigate } from 'react-router-dom';
import { APP_NAME } from '../lib/constants';
import { AlertIcon, JocastaCrestIcon } from './Icons';

export function Footer() {
  const location = useLocation();
  const navigate = useNavigate();

  const handleSectionJump = (e: React.MouseEvent, sectionId: string, fallbackRoute: string) => {
    e.preventDefault();
    if (location.pathname === '/') {
      const el = document.getElementById(sectionId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    navigate(fallbackRoute);
  };

  return (
    <footer className="relative border-t border-indigo/80 bg-ink-soft overflow-hidden">
      {/* Top subtle engraved shimmer */}
      <div className="engraved-rule" />

      <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-14 pb-10 space-y-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Brand & Attribution */}
          <div className="lg:col-span-5 space-y-4">
            <Link to="/" className="inline-flex items-center gap-2.5 text-white group">
              <JocastaCrestIcon className="w-6 h-6 text-mist group-hover:text-white transition-colors" />
              <span className="font-display text-lg tracking-[0.22em] uppercase font-semibold">
                {APP_NAME}
              </span>
            </Link>

            <p className="text-sm leading-relaxed text-lavender/85 max-w-md">
              Chunk-level English prose inspection built to surface statistical language patterns
              calmly and transparently.
            </p>

            <div className="inline-flex items-center gap-2.5 rounded-md border border-cobalt/80 bg-midnight/80 px-3.5 py-2 text-xs text-lavender">
              <span className="w-1.5 h-1.5 rounded-full bg-mist" aria-hidden="true" />
              <span>
                Developed and maintained by <strong className="text-white font-medium">Akash</strong>
              </span>
            </div>
          </div>

          {/* Model Reliability Concern Notice */}
          <div className="lg:col-span-7 rounded-xl border border-indigo engraved-surface-deep p-5 sm:p-6 space-y-2.5">
            <div className="flex items-center gap-2.5 text-white">
              <AlertIcon className="w-4 h-4 text-mist shrink-0" />
              <h2 className="font-display text-xs sm:text-sm uppercase tracking-[0.16em]">
                AI Model Reliability Notice
              </h2>
            </div>
            <p className="text-xs sm:text-sm leading-relaxed text-periwinkle">
              This AI detection model is <span className="text-lavender font-medium">not guaranteed</span>{' '}
              to be accurate and can produce wrong results—including false positives on formal,
              academic, or non-native English writing and false negatives on heavily edited or newer
              AI-generated prose. Never rely on automated scores as proof of authorship.
            </p>
          </div>
        </div>

        <div className="engraved-rule" />

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 text-xs text-periwinkle">
          <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-6">
            <a
              href="#analyze"
              onClick={(e) => handleSectionJump(e, 'analyze', '/analyze')}
              className="hover:text-mist transition-colors"
            >
              Analyze
            </a>
            <a
              href="#how-it-works"
              onClick={(e) => handleSectionJump(e, 'how-it-works', '/how-it-works')}
              className="hover:text-mist transition-colors"
            >
              How it works
            </a>
            <a
              href="#about"
              onClick={(e) => handleSectionJump(e, 'about', '/about')}
              className="hover:text-mist transition-colors"
            >
              About &amp; Limits
            </a>
          </nav>

          <p className="font-mono text-[11px] tracking-wide text-periwinkle/90">
            Developed &amp; maintained by Akash &middot; {APP_NAME}
          </p>
        </div>
      </div>
    </footer>
  );
}
