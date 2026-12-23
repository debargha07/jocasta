import { Link } from 'react-router-dom';
import { ArrowRightIcon } from '../components/Icons';
import { MethodologyBackdrop } from '../components/MethodologyBackdrop';
import { RevealSection } from '../components/RevealSection';
import { APP_NAME } from '../lib/constants';

export function AboutPage() {
  return (
    <div className="mt-16 relative overflow-hidden bg-ink-soft pt-[215px] sm:pt-[315px] lg:pt-[395px] pb-24">
      <MethodologyBackdrop imageBase="about-bg" objectPositionClass="object-[50%_20%]" />
      <div className="relative z-10 max-w-4xl mx-auto px-5 sm:px-8 space-y-10">
        <RevealSection>
          <div className="space-y-4">
            <p className="text-xs uppercase tracking-[0.24em] text-mist">About &amp; Privacy</p>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl text-white tracking-wide">
              Calm judgment over false certainty
            </h1>
            <p className="text-base sm:text-lg text-lavender/90 leading-relaxed">
              {APP_NAME} is built for editors, educators, and writers who need transparent
              section-level diagnostics without sensationalized scores or opaque claims of proof.
            </p>
          </div>
        </RevealSection>

        <RevealSection delay={0.06}>
          <div className="space-y-6">
            <section className="rounded-lg border border-indigo engraved-surface p-6 sm:p-8 space-y-3">
              <h2 className="font-display text-xl text-white tracking-wide">Privacy by default</h2>
              <p className="text-sm sm:text-base text-lavender/85 leading-relaxed">
                Your text is processed to produce a result and is not stored by default. In the
                browser, submitted passages remain strictly in active session memory and are never
                written to browser storage.
              </p>
            </section>

            <section className="rounded-lg border border-indigo engraved-surface p-6 sm:p-8 space-y-3">
              <h2 className="font-display text-xl text-white tracking-wide">
                Responsible interpretation
              </h2>
              <p className="text-sm sm:text-base text-lavender/85 leading-relaxed">
                Statistical language detection is never guaranteed and can produce wrong results.
                False positives can occur on formal prose, ESL writing, and heavily revised drafts.
                Always pair automated signals with human review and dialogue.
              </p>
            </section>

            <section className="rounded-lg border border-indigo engraved-surface-deep p-6 sm:p-8 space-y-3">
              <h2 className="font-display text-xl text-white tracking-wide">
                System architecture
              </h2>
              <p className="text-sm sm:text-base text-periwinkle leading-relaxed">
                The frontend connects to a FastAPI backend running a fine-tuned DeBERTa-v3
                classifier with 200-word sliding chunks (100-word stride) scored against a
                calibrated margin threshold, or can run standalone in mock mode.
              </p>
            </section>
          </div>
        </RevealSection>

        <RevealSection delay={0.1}>
          <div>
            <Link
              to="/analyze"
              className="inline-flex items-center gap-2 px-5 py-3 rounded border border-cobalt bg-cobalt text-white text-sm font-medium hover:border-mist hover:shadow-mist-glow-sm hover:-translate-y-0.5 transition-all"
            >
              <span>Go to analyzer</span>
              <ArrowRightIcon className="w-4 h-4" />
            </Link>
          </div>
        </RevealSection>
      </div>
    </div>
  );
}
