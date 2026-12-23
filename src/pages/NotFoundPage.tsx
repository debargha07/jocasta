import { Link } from 'react-router-dom';
import { HeroArtwork } from '../components/HeroArtwork';
import { ArrowRightIcon } from '../components/Icons';

export function NotFoundPage() {
  return (
    <div className="min-h-[82vh] pt-28 pb-16 flex items-center justify-center">
      <div className="max-w-lg mx-auto px-5 text-center space-y-6">
        <div className="flex justify-center">
          <HeroArtwork compact disableInteractive />
        </div>

        <div className="space-y-2">
          <p className="font-mono text-xs uppercase tracking-[0.25em] text-mist">404</p>
          <h1 className="font-display text-3xl text-white tracking-wide">
            This passage leads nowhere
          </h1>
          <p className="text-sm text-periwinkle">
            The page you requested does not exist in this archive.
          </p>
        </div>

        <Link
          to="/"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded border border-cobalt bg-cobalt text-white text-sm font-medium hover:border-mist hover:shadow-mist-glow-sm hover:-translate-y-0.5 transition-all"
        >
          <span>Return home</span>
          <ArrowRightIcon className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}

