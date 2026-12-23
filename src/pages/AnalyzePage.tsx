import { Link } from 'react-router-dom';
import { Analyzer } from '../components/Analyzer';
import { ArrowRightIcon } from '../components/Icons';
import { RevealSection } from '../components/RevealSection';
import { APP_NAME } from '../lib/constants';

export function AnalyzePage() {
  return (
    <div className="pt-28 pb-24">
      <div className="max-w-5xl mx-auto px-5 sm:px-8 space-y-8">
        <RevealSection>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.24em] text-mist mb-2">
                {APP_NAME} Workspace
              </p>
              <h1 className="font-display text-3xl sm:text-4xl text-white tracking-wide">
                Analyze a passage or document
              </h1>
            </div>
            <Link
              to="/how-it-works"
              className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.14em] text-periwinkle hover:text-mist transition-colors"
            >
              <span>Scoring rules</span>
              <ArrowRightIcon className="w-3.5 h-3.5" />
            </Link>
          </div>
        </RevealSection>

        <RevealSection delay={0.08}>
          <Analyzer />
        </RevealSection>
      </div>
    </div>
  );
}

