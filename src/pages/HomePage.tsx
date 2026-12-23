import { Link } from 'react-router-dom';
import { Analyzer } from '../components/Analyzer';
import { HeroArtwork } from '../components/HeroArtwork';
import { ArrowRightIcon, SignalAiIcon, SignalHumanIcon, SignalUncertainIcon } from '../components/Icons';
import { MethodologyBackdrop } from '../components/MethodologyBackdrop';
import { RevealSection } from '../components/RevealSection';
import { APP_NAME } from '../lib/constants';

const STEPS = [
  {
    number: '01',
    title: 'Upload',
    detail: 'Paste raw English prose or attach a PDF, DOCX, or TXT manuscript up to 10 MB.',
  },
  {
    number: '02',
    title: 'Split into chunks',
    detail: 'Long documents are divided into overlapping 200-word passages so mixed drafts stay visible.',
  },
  {
    number: '03',
    title: 'Score each chunk',
    detail: 'Each section receives a margin score measuring distance from the calibrated threshold.',
  },
  {
    number: '04',
    title: 'Verdict',
    detail: 'The median margin across all chunks yields a calm estimate alongside a full section map.',
  },
];

const LIMITS = [
  {
    title: 'Not proof of authorship',
    detail:
      'Detection outputs are statistical estimates based on surface regularity, never conclusive evidence of how a text was written.',
  },
  {
    title: 'Less reliable on short text',
    detail:
      'Passages under 100 words lack enough context for chunk aggregation. Longer documents produce steadier median scores.',
  },
  {
    title: 'Formal or non-native English',
    detail:
      'Highly structured academic prose, legal boilerplate, or non-native English phrasing can resemble model-generated patterns.',
  },
  {
    title: 'New AI models may evade it',
    detail:
      'Unseen model families, heavy human revision, or deliberate paraphrasing can blur the boundary between synthetic and human text.',
  },
];

export function HomePage() {
  const scrollToAnalyzer = (e: React.MouseEvent) => {
    e.preventDefault();
    document.getElementById('analyze')?.scrollIntoView({ behavior: 'smooth' });
  };

  const scrollToHowItWorks = (e: React.MouseEvent) => {
    e.preventDefault();
    document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div>
      {/* 1. Full-viewport Hero */}
      <section className="relative min-h-screen flex items-center pt-24 pb-16 lg:pt-20 lg:pb-16 overflow-hidden">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 w-full">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
            {/* LEFT = content (order-2 on mobile, order-1 on desktop) */}
            <div className="order-2 lg:order-1 lg:col-span-6 space-y-6 text-center lg:text-left">
              <p className="text-xs font-medium uppercase tracking-[0.28em] text-mist">
                AI Text Detection
              </p>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] leading-[1.1] font-semibold tracking-wide text-white">
                Human mind, or machine?
              </h1>

              {/*<p className="text-base sm:text-lg text-lavender/90 leading-relaxed max-w-xl mx-auto lg:mx-0">
                {APP_NAME} inspects English writing section by section, weighing statistical rhythm
                against calibrated thresholds to surface where synthetic patterns appear.
              </p>*/}

              {/* Primary + Secondary CTAs */}
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 pt-1">
                <a
                  href="#analyze"
                  onClick={scrollToAnalyzer}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded border border-cobalt bg-cobalt text-white text-sm font-medium tracking-wide hover:border-mist hover:shadow-mist-glow hover:-translate-y-0.5 transition-all duration-200"
                >
                  <span>Analyze text</span>
                  <ArrowRightIcon className="w-4 h-4" />
                </a>

                <a
                  href="#how-it-works"
                  onClick={scrollToHowItWorks}
                  className="inline-flex items-center justify-center px-6 py-3.5 rounded border border-indigo bg-ink-soft/80 text-lavender text-sm font-medium tracking-wide hover:border-cobalt hover:text-white hover:-translate-y-0.5 transition-all duration-200"
                >
                  How it works
                </a>
              </div>

              {/* Three small stat chips */}
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2.5 pt-2">
                {['Chunk-level analysis', 'PDF / DOCX / TXT', 'Private by default'].map((chip) => (
                  <span
                    key={chip}
                    className="inline-flex items-center px-3 py-1.5 rounded border border-indigo/90 bg-ink-soft text-xs font-mono text-periwinkle"
                  >
                    {chip}
                  </span>
                ))}
              </div>
            </div>

            {/* RIGHT = floating artwork (order-1 on mobile at ~70% width centred, order-2 on desktop) */}
            <div className="order-1 lg:order-2 lg:col-span-6 flex items-center justify-center">
              <div className="w-[70%] sm:w-[58%] lg:w-full flex justify-center">
                <HeroArtwork />
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="engraved-rule" />
      </div>

      {/* 2. Analyzer Section */}
      <section id="analyze" aria-label="Text analyzer" className="py-20 sm:py-24 scroll-mt-20">
        <div className="max-w-5xl mx-auto px-5 sm:px-8">
          <RevealSection>
            <Analyzer />
          </RevealSection>
        </div>
      </section>

      {/* 3. How it works (4 numbered steps in a horizontal row with thin line connectors) */}
      <section
        id="how-it-works"
        aria-labelledby="how-it-works-heading"
        className="relative overflow-hidden pt-[215px] sm:pt-[315px] lg:pt-[395px] pb-20 sm:pb-24 border-t border-indigo/70 bg-ink-soft"
      >
        <MethodologyBackdrop />
        <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8">
          <RevealSection>
            <div className="max-w-2xl mb-10">
              <p className="text-xs uppercase tracking-[0.24em] text-mist mb-2">Methodology</p>
              <h2
                id="how-it-works-heading"
                className="font-display text-2xl sm:text-3xl text-white tracking-wide"
              >
                How {APP_NAME} evaluates a document
              </h2>
              <p className="mt-3 text-sm sm:text-base text-lavender/90 leading-relaxed">
                Rather than collapsing an entire manuscript into a single opaque guess, the pipeline
                scores overlapping passages individually and reports the median signal.
              </p>
            </div>

            <div className="relative grid grid-cols-1 md:grid-cols-4 gap-6">
              {/* Thin horizontal connector on desktop */}
              <div
                aria-hidden="true"
                className="hidden md:block absolute top-8 left-12 right-12 h-px bg-cobalt/70"
              />

              {STEPS.map((step) => (
                <div
                  key={step.number}
                  className="relative rounded-lg border border-indigo bg-midnight/85 backdrop-blur-sm p-6 flex flex-col justify-between"
                >
                  <div>
                    <div className="inline-flex items-center justify-center w-10 h-10 rounded-full border border-cobalt bg-ink font-mono text-xs text-mist mb-5 relative z-10">
                      {step.number}
                    </div>
                    <h3 className="font-display text-lg text-white tracking-wide mb-2">
                      {step.title}
                    </h3>
                    <p className="text-sm text-periwinkle leading-relaxed">{step.detail}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-lg border border-indigo/80 bg-ink px-5 py-4">
              <div className="flex flex-wrap items-center gap-6 text-xs text-periwinkle">
                <span className="inline-flex items-center gap-2 text-white">
                  <SignalAiIcon className="w-4 h-4 text-lavender" />
                  Likely AI-generated
                </span>
                <span className="inline-flex items-center gap-2 text-mist">
                  <SignalUncertainIcon className="w-4 h-4 text-mist" />
                  Uncertain
                </span>
                <span className="inline-flex items-center gap-2 text-periwinkle">
                  <SignalHumanIcon className="w-4 h-4 text-cobalt" />
                  No strong AI signal
                </span>
              </div>
              <Link
                to="/how-it-works"
                className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.14em] text-mist hover:text-white transition-colors"
              >
                <span>Read full methodology</span>
                <ArrowRightIcon className="w-3.5 h-3.5" />
              </Link>
            </div>
          </RevealSection>
        </div>
      </section>

      {/* 4. About & Honest limits section */}
      <section
        id="about"
        aria-labelledby="about-section-heading"
        className="relative overflow-hidden pt-[215px] sm:pt-[315px] lg:pt-[395px] pb-20 sm:pb-24 border-t border-indigo/70 bg-ink-soft"
      >
        <MethodologyBackdrop imageBase="about-bg" objectPositionClass="object-[50%_20%]" />
        <div className="relative z-10 max-w-5xl mx-auto px-5 sm:px-8">
          <RevealSection>
            <div className="rounded-xl border border-indigo engraved-surface p-6 sm:p-10">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
                <div className="max-w-2xl">
                  <p className="text-xs uppercase tracking-[0.24em] text-mist mb-2">
                    About &amp; Calibrated Trust
                  </p>
                  <h2
                    id="about-section-heading"
                    className="font-display text-2xl sm:text-3xl text-white tracking-wide"
                  >
                    Honest limits of statistical detection
                  </h2>
                  <p className="mt-3 text-sm sm:text-base text-lavender/85 leading-relaxed">
                    {APP_NAME} processes submitted text solely to generate a diagnostic estimate and
                    does not store prose by default. Any classifier operating on prose can produce
                    wrong results—interpret signals alongside editorial context and dialogue.
                  </p>
                </div>

                <Link
                  to="/about"
                  className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.14em] text-mist hover:text-white transition-colors shrink-0"
                >
                  <span>Privacy &amp; details</span>
                  <ArrowRightIcon className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {LIMITS.map((item) => (
                  <div
                    key={item.title}
                    className="rounded-lg border border-indigo/80 bg-ink-soft/80 p-5 space-y-2"
                  >
                    <h3 className="font-display text-base text-white tracking-wide">
                      {item.title}
                    </h3>
                    <p className="text-sm text-periwinkle leading-relaxed">{item.detail}</p>
                  </div>
                ))}
              </div>
            </div>
          </RevealSection>
        </div>
      </section>
    </div>
  );
}

