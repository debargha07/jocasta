import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { APP_NAME } from '../lib/constants';
import { JocastaCrestIcon } from './Icons';

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleBrandClick = () => {
    if (location.pathname === '/') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-ink/70 backdrop-blur-md border-b border-indigo/80'
          : 'bg-transparent border-b border-transparent'
      }`}
    >
      <nav
        aria-label="Primary header"
        className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-center"
      >
        <div className="flex items-center gap-4 sm:gap-6">
          <span
            aria-hidden="true"
            className="hidden sm:block w-14 md:w-20 h-px bg-gradient-to-r from-transparent to-cobalt/80"
          />

          <Link
            to="/"
            onClick={handleBrandClick}
            className="inline-flex items-center gap-2.5 text-white hover:text-mist transition-colors group"
          >
            <JocastaCrestIcon className="w-6 h-6 text-mist group-hover:text-white transition-colors" />
            <span className="font-display text-lg sm:text-xl tracking-[0.24em] uppercase font-semibold">
              {APP_NAME}
            </span>
          </Link>

          <span
            aria-hidden="true"
            className="hidden sm:block w-14 md:w-20 h-px bg-gradient-to-l from-transparent to-cobalt/80"
          />
        </div>
      </nav>
    </header>
  );
}
