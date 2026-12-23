import { Link } from 'react-router-dom';
import { ArrowRightIcon } from '../components/Icons';
import { MethodologyBackdrop } from '../components/MethodologyBackdrop';
import { RevealSection } from '../components/RevealSection';
import { APP_NAME } from '../lib/constants';

export function HowItWorksPage() {
  return (
    <div className="mt-16 relative overflow-hidden bg-ink-soft pt-[215px] sm:pt-[315px] lg:pt-[395px] pb-24">
      <MethodologyBackdrop />
      <div className="relative z-10 max-w-4xl mx-auto px-5 sm:px-8 space-y-12">
        <RevealSection>
          <div className="space-y-4">
            <p className="text-xs uppercase tracking-[0.24em] text-mist">Methodology</p>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl text-white tracking-wide">
              How {APP_NAME} measures text signals
            </h1>
            <p className="text-base sm:text-lg text-lavender/90 leading-relaxed">
              Instead of issuing a single unexplained percentage, {APP_NAME} divides your manuscript
              into overlapping windows, scores each one against a calibrated threshold, and reports
              the median signal across the document.
            </p>
          </div>
        </RevealSection>

        <RevealSection delay={0.06}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <section className="rounded-lg border border-indigo engraved-surface p-6 space-y-3">
              <p className="font-mono text-xs text-mist">01 &middot; CHUNKING</p>
              <h2 className="font-display text-xl text-white tracking-wide">
                200-word sliding windows
              </h2>
              <p className="text-sm text-periwinkle leading-relaxed">
                Documents are segmented into 200-word chunks with a 100-word stride. Overlapping
                windows preserve sentence continuity across boundaries and reveal whether a specific
                middle section differs from surrounding human prose.
              </p>
            </section>

            <section className="rounded-lg border border-indigo engraved-surface p-6 space-y-3">
              <p className="font-mono text-xs text-mist">02 &middot; MEDIAN RULE</p>
              <h2 className="font-display text-xl text-white tracking-wide">
                Why median margin matters
              </h2>
              <p className="text-sm text-periwinkle leading-relaxed">
                A single formal paragraph or citation block can spike an average. Using the median
                margin across chunks prevents isolated anomalies from dominating the overall verdict,
                while the heatmap still exposes individual sections.
              </p>
            </section>

            <section className="rounded-lg border border-indigo engraved-surface p-6 space-y-3">
              <p className="font-mono text-xs text-mist">03 &middot; SIGNAL STRENGTH</p>
              <h2 className="font-display text-xl text-white tracking-wide">
                Margins, not probabilities
              </h2>
              <p className="text-sm text-periwinkle leading-relaxed">
                Raw model outputs are reported as a signal margin relative to an empirical threshold,
                never as a false certainty percentage like &ldquo;94% AI&rdquo;. Margins above the
                threshold flag a chunk; medians near the boundary remain &ldquo;Uncertain&rdquo;.
              </p>
            </section>

            <section className="rounded-lg border border-indigo engraved-surface p-6 space-y-3">
              <p className="font-mono text-xs text-mist">04 &middot; LIMITATIONS</p>
              <h2 className="font-display text-xl text-white tracking-wide">
                Where detection can misfire
              </h2>
              <p className="text-sm text-periwinkle leading-relaxed">
                Short inputs under 100 words, heavily templated academic or legal prose, non-native
                English writing, and lightly edited outputs from newer models can all shift chunk
                scores unpredictably.
              </p>
            </section>
          </div>
        </RevealSection>

        <RevealSection delay={0.1}>
          <div className="rounded-lg border border-cobalt/80 bg-midnight p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="space-y-1.5">
              <h2 className="font-display text-xl text-white">Test a passage directly</h2>
              <p className="text-sm text-periwinkle">
                Explore the chunk heatmap and section breakdown using the live analyzer or built-in
                examples.
              </p>
            </div>
            <Link
              to="/analyze"
              className="inline-flex items-center gap-2 px-5 py-3 rounded border border-cobalt bg-cobalt text-white text-sm font-medium hover:border-mist hover:shadow-mist-glow-sm hover:-translate-y-0.5 transition-all shrink-0 self-start sm:self-center"
            >
              <span>Open analyzer</span>
              <ArrowRightIcon className="w-4 h-4" />
            </Link>
          </div>
        </RevealSection>
      </div>
    </div>
  );
}

