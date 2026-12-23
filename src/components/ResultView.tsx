import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import type { AnalysisResult, Verdict } from '../lib/api';
import { APP_NAME } from '../lib/constants';
import {
  CheckIcon,
  CopyIcon,
  DownloadIcon,
  RefreshIcon,
  SignalAiIcon,
  SignalHumanIcon,
  SignalUncertainIcon,
} from './Icons';

interface ResultViewProps {
  result: AnalysisResult;
  onReset: () => void;
}

const VERDICT_META: Record<
  Verdict,
  {
    label: string;
    explanation: string;
    cardClass: string;
    badgeClass: string;
    titleClass: string;
    Icon: typeof SignalAiIcon;
  }
> = {
  likely_ai: {
    label: 'Likely AI-generated',
    explanation:
      'A majority of analysed sections exhibit statistical patterns consistent with synthetic language generation.',
    cardClass: 'border-mist/70 bg-navy shadow-mist-glow',
    badgeClass: 'border-mist/60 bg-lavender/15 text-white',
    titleClass: 'text-white',
    Icon: SignalAiIcon,
  },
  uncertain: {
    label: 'Uncertain',
    explanation:
      'Signals are mixed or sit near the decision threshold; the passage may be edited, hybrid, or stylistically ambiguous.',
    cardClass: 'border-cobalt bg-navy shadow-mist-glow-sm',
    badgeClass: 'border-mist/40 bg-cobalt/35 text-mist',
    titleClass: 'text-mist',
    Icon: SignalUncertainIcon,
  },
  no_strong_signal: {
    label: 'No strong AI signal',
    explanation:
      'Analysed sections fall below the synthetic-signal threshold and align more closely with varied human prose.',
    cardClass: 'border-indigo bg-midnight',
    badgeClass: 'border-cobalt/70 bg-indigo/45 text-periwinkle',
    titleClass: 'text-lavender',
    Icon: SignalHumanIcon,
  },
};

function computeMarginScale(threshold: number, values: number[]) {
  const allSmallUnit =
    threshold >= 0 &&
    threshold <= 1.2 &&
    values.every((v) => v >= 0 && v <= 1.2);

  if (allSmallUnit) {
    return {
      minScale: 0,
      maxScale: 1,
      decimals: 1,
      normalize: (v: number) => Math.max(0, Math.min(1, v)),
    };
  }

  const minVal = Math.min(threshold, ...values);
  const maxVal = Math.max(threshold, ...values);
  const minScale = Math.floor(Math.min(-Math.abs(threshold), minVal - 1));
  const maxScale = Math.ceil(Math.max(Math.abs(threshold) * 1.75, maxVal + 1));
  const span = Math.max(1, maxScale - minScale);

  return {
    minScale,
    maxScale,
    decimals: 0,
    normalize: (v: number) => Math.max(0, Math.min(1, (v - minScale) / span)),
  };
}

function SignalStrengthGauge({
  medianMargin,
  threshold,
  verdict,
  scale,
}: {
  medianMargin: number;
  threshold: number;
  verdict: Verdict;
  scale: ReturnType<typeof computeMarginScale>;
}) {
  const value = scale.normalize(medianMargin);
  const thr = scale.normalize(threshold);

  // Semicircle from 180deg (left) to 0deg (right) centered at (100, 96) with r=72
  const r = 72;
  const cx = 100;
  const cy = 96;
  const arcLen = Math.PI * r;
  const fillLen = value * arcLen;

  const thrAngle = Math.PI * (1 - thr);
  const tx1 = cx + (r - 9) * Math.cos(thrAngle);
  const ty1 = cy - (r - 9) * Math.sin(thrAngle);
  const tx2 = cx + (r + 9) * Math.cos(thrAngle);
  const ty2 = cy - (r + 9) * Math.sin(thrAngle);

  const valAngle = Math.PI * (1 - value);
  const vx = cx + r * Math.cos(valAngle);
  const vy = cy - r * Math.sin(valAngle);

  const strokeColor =
    verdict === 'likely_ai' ? '#FFFFFF' : verdict === 'uncertain' ? '#B0BCE4' : '#737FAF';

  return (
    <div className="flex flex-col items-center justify-center p-4 rounded border border-indigo/80 bg-ink-soft/70 min-w-[210px]">
      <span className="text-[11px] uppercase tracking-[0.16em] text-periwinkle font-medium mb-1">
        Signal strength
      </span>
      <svg
        viewBox="0 0 200 118"
        className="w-44 h-26 overflow-visible"
        role="img"
        aria-label={`Signal strength meter: median margin ${medianMargin.toFixed(2)} against threshold ${threshold.toFixed(2)}`}
      >
        {/* Background track */}
        <path
          d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
          fill="none"
          stroke="#181858"
          strokeWidth="10"
          strokeLinecap="round"
        />

        {/* Active signal arc */}
        <path
          d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
          fill="none"
          stroke={strokeColor}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={`${fillLen} ${arcLen}`}
        />

        {/* Threshold marker */}
        <line
          x1={tx1}
          y1={ty1}
          x2={tx2}
          y2={ty2}
          stroke="#D8D8F8"
          strokeWidth="2"
          strokeLinecap="round"
        />

        {/* Needle dot */}
        <circle cx={vx} cy={vy} r="4.5" fill="#FFFFFF" stroke="#313F7E" strokeWidth="2" />

        {/* Scale labels */}
        <text x="12" y="114" className="fill-periwinkle text-[10px] font-mono">
          {scale.minScale.toFixed(scale.decimals)}
        </text>
        <text x="188" y="114" textAnchor="end" className="fill-periwinkle text-[10px] font-mono">
          {scale.maxScale.toFixed(scale.decimals)}
        </text>
      </svg>

      <div className="flex items-baseline gap-2 mt-1">
        <span className="font-mono text-xl font-medium text-white">
          {medianMargin.toFixed(2)}
        </span>
        <span className="font-mono text-xs text-periwinkle">
          / thr {threshold.toFixed(2)}
        </span>
      </div>
    </div>
  );
}

export function ResultView({ result, onReset }: ResultViewProps) {
  const prefersReduced = useReducedMotion();
  const [activeChunkIndex, setActiveChunkIndex] = useState<number | null>(null);
  const [selectedChunkIndex, setSelectedChunkIndex] = useState<number | null>(null);
  const [onlyFlagged, setOnlyFlagged] = useState(false);
  const [copied, setCopied] = useState(false);

  const meta = VERDICT_META[result.verdict];
  const VerdictIcon = meta.Icon;

  const flaggedCount = result.chunks.filter((c) => c.flagged).length;
  const flaggedPct = Math.round(result.share_flagged * 100);
  const scale = computeMarginScale(result.threshold, [
    result.median_margin,
    ...result.chunks.map((c) => c.margin),
  ]);
  const thrLineBottomPct = Math.max(4, Math.min(96, Math.round(scale.normalize(result.threshold) * 100)));
  const displayedChunks = onlyFlagged ? result.chunks.filter((c) => c.flagged) : result.chunks;
  const activeChunk =
    activeChunkIndex !== null
      ? result.chunks.find((c) => c.index === activeChunkIndex) ?? null
      : null;

  const handleCopySummary = async () => {
    const summary = [
      `${APP_NAME} Analysis Summary (${result.request_id})`,
      `Verdict: ${meta.label}`,
      `Words analysed: ${result.words}`,
      `Chunks analysed: ${result.chunks.length}`,
      `Chunks flagged: ${flaggedCount} (${flaggedPct}%)`,
      `Median margin: ${result.median_margin.toFixed(2)} (threshold ${result.threshold.toFixed(2)})`,
      `Note: Probabilistic signal estimate only, not proof of authorship.`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleDownloadJson = () => {
    const payload = {
      app: APP_NAME,
      exported_at: new Date().toISOString(),
      disclaimer:
        'This is a probabilistic estimate, not proof. Do not use it as the sole basis for accusing anyone.',
      result,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${APP_NAME.toLowerCase()}-report-${result.request_id}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleJumpToChunk = (index: number) => {
    setSelectedChunkIndex(index);
    setActiveChunkIndex(index);
    if (onlyFlagged && !result.chunks[index]?.flagged) {
      setOnlyFlagged(false);
    }
    const el = document.getElementById(`chunk-block-${index}`);
    if (el) {
      el.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'nearest' });
    }
  };

  return (
    <motion.div
      initial={prefersReduced ? false : { opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="space-y-6"
      aria-live="polite"
    >
      {/* 1. Verdict Card */}
      <div className={`rounded-lg border p-6 sm:p-7 transition-colors ${meta.cardClass}`}>
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div
              className={`inline-flex items-center gap-2 px-3 py-1 rounded border text-xs uppercase tracking-[0.14em] font-medium ${meta.badgeClass}`}
            >
              <VerdictIcon className="w-4 h-4" />
              <span>Verdict</span>
            </div>

            <h3 className={`font-display text-2xl sm:text-3xl font-semibold tracking-wide ${meta.titleClass}`}>
              {meta.label}
            </h3>

            <p className="text-sm sm:text-base text-lavender/90 leading-relaxed">
              {meta.explanation}
            </p>
          </div>

          <SignalStrengthGauge
            medianMargin={result.median_margin}
            threshold={result.threshold}
            verdict={result.verdict}
            scale={scale}
          />
        </div>
      </div>

      {/* 2. Key Numbers (JetBrains Mono) */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {[
          { label: 'Words', value: String(result.words) },
          { label: 'Chunks analysed', value: String(result.chunks.length) },
          { label: 'Chunks flagged', value: `${flaggedCount} (${flaggedPct}%)` },
          { label: 'Median margin', value: result.median_margin.toFixed(2) },
          { label: 'Threshold', value: result.threshold.toFixed(2) },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded border border-indigo/90 bg-ink-soft px-4 py-3.5"
          >
            <div className="text-[11px] uppercase tracking-[0.14em] text-periwinkle">
              {stat.label}
            </div>
            <div className="mt-1.5 font-mono text-lg sm:text-xl font-medium text-white">
              {stat.value}
            </div>
          </div>
        ))}
      </div>

      {/* 3. Chunk Heatmap */}
      <div className="rounded-lg border border-indigo bg-ink-soft p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h4 className="font-display text-sm uppercase tracking-[0.15em] text-white">
              Chunk heatmap
            </h4>
            <p className="text-xs text-periwinkle mt-0.5">
              Brighter bars exceed the threshold ({result.threshold.toFixed(2)}). Hover, focus, or
              tap a bar to inspect its passage.
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs text-periwinkle">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-lavender inline-block" />
              Flagged
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-cobalt inline-block" />
              Below threshold
            </span>
          </div>
        </div>

        <div
          className="rounded border border-indigo/70 bg-ink px-4 py-3 overflow-x-auto"
          role="group"
          aria-label="Chunk signal bars"
        >
          <div className="relative flex items-end justify-center gap-2 sm:gap-2.5 h-28 min-w-full">
            {result.chunks.map((chunk) => {
              const heightPct = Math.max(
                10,
                Math.min(100, Math.round(scale.normalize(chunk.margin) * 100))
              );
              const isActive =
                activeChunkIndex === chunk.index || selectedChunkIndex === chunk.index;

              return (
                <button
                  key={chunk.index}
                  type="button"
                  onMouseEnter={() => setActiveChunkIndex(chunk.index)}
                  onMouseLeave={() => setActiveChunkIndex(null)}
                  onFocus={() => setActiveChunkIndex(chunk.index)}
                  onBlur={() => setActiveChunkIndex(null)}
                  onClick={() => handleJumpToChunk(chunk.index)}
                  aria-label={`Chunk ${chunk.index + 1}, margin ${chunk.margin.toFixed(2)}, ${
                    chunk.flagged ? 'flagged above threshold' : 'below threshold'
                  }`}
                  className={`group relative flex-1 min-w-[16px] max-w-[36px] h-full flex items-end justify-center rounded-sm transition-transform focus-visible:outline-2 focus-visible:outline-mist ${
                    isActive ? 'scale-y-105' : ''
                  }`}
                >
                  <span
                    style={{ height: `${heightPct}%` }}
                    className={`w-full rounded-t-sm transition-all duration-200 ${
                      chunk.flagged
                        ? isActive
                          ? 'bg-white shadow-mist-glow'
                          : 'bg-lavender/90 group-hover:bg-white'
                        : isActive
                          ? 'bg-mist/80'
                          : 'bg-cobalt/65 group-hover:bg-periwinkle/80'
                    }`}
                  />
                </button>
              );
            })}

            {/* Threshold reference line across bars */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 border-t border-dashed border-mist/45"
              style={{ bottom: `${thrLineBottomPct}%` }}
            />
          </div>
        </div>

        {/* Tooltip / Live Inspector */}
        <div className="min-h-[64px] rounded border border-indigo/70 bg-midnight/60 px-4 py-3 text-xs">
          {activeChunk ? (
            <div className="space-y-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-white font-medium">
                  Chunk #{activeChunk.index + 1} &middot; margin {activeChunk.margin.toFixed(2)}
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded border text-[11px] uppercase tracking-wider ${
                    activeChunk.flagged
                      ? 'border-mist/60 bg-lavender/15 text-white'
                      : 'border-indigo bg-navy text-periwinkle'
                  }`}
                >
                  {activeChunk.flagged ? (
                    <>
                      <SignalAiIcon className="w-3 h-3" /> Flagged
                    </>
                  ) : (
                    <>
                      <SignalHumanIcon className="w-3 h-3" /> Below threshold
                    </>
                  )}
                </span>
              </div>
              <p className="text-lavender/90 leading-relaxed">{activeChunk.preview}</p>
            </div>
          ) : (
            <p className="text-periwinkle leading-relaxed">
              Select or hover over any bar above to preview that section&apos;s margin score and
              opening lines.
            </p>
          )}
        </div>
      </div>

      {/* 4. Highlighted Text View */}
      <div className="rounded-lg border border-indigo bg-ink-soft p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h4 className="font-display text-sm uppercase tracking-[0.15em] text-white">
              Section breakdown
            </h4>
            <p className="text-xs text-periwinkle mt-0.5">
              Text is divided into sequential sections scored independently against the threshold.
            </p>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={onlyFlagged}
            onClick={() => setOnlyFlagged((prev) => !prev)}
            className={`inline-flex items-center gap-2.5 px-3.5 py-2 rounded border text-xs font-medium transition-colors ${
              onlyFlagged
                ? 'border-mist bg-cobalt/45 text-white'
                : 'border-indigo bg-ink text-lavender hover:border-cobalt'
            }`}
          >
            <span
              aria-hidden="true"
              className={`w-7 h-4 rounded-full p-0.5 transition-colors flex items-center ${
                onlyFlagged ? 'bg-mist justify-end' : 'bg-indigo justify-start'
              }`}
            >
              <span className="w-3 h-3 rounded-full bg-ink block" />
            </span>
            <span>Show only flagged sections</span>
          </button>
        </div>

        {displayedChunks.length === 0 ? (
          <div className="rounded border border-indigo/70 bg-midnight/50 p-6 text-center text-sm text-periwinkle">
            No sections exceeded the threshold of {result.threshold.toFixed(2)}. Toggle off the
            filter to read all analysed sections.
          </div>
        ) : (
          <div className="space-y-3">
            {displayedChunks.map((chunk) => {
              const isSelected = selectedChunkIndex === chunk.index;
              return (
                <article
                  key={chunk.index}
                  id={`chunk-block-${chunk.index}`}
                  className={`rounded border p-4 sm:p-5 transition-all ${
                    chunk.flagged
                      ? 'border-mist/55 bg-lavender/[0.08]'
                      : 'border-indigo/80 bg-midnight/50'
                  } ${isSelected ? 'ring-1 ring-mist' : ''}`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono text-xs text-periwinkle">
                        Section {chunk.index + 1}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded border text-[11px] uppercase tracking-wider ${
                          chunk.flagged
                            ? 'border-mist/60 bg-lavender/15 text-white'
                            : 'border-indigo bg-navy/80 text-periwinkle'
                        }`}
                      >
                        {chunk.flagged ? (
                          <>
                            <SignalAiIcon className="w-3 h-3" />
                            <span>Flagged</span>
                          </>
                        ) : (
                          <>
                            <SignalHumanIcon className="w-3 h-3" />
                            <span>Calm</span>
                          </>
                        )}
                      </span>
                    </div>

                    <span className="font-mono text-xs text-mist">
                      margin {chunk.margin.toFixed(2)}
                    </span>
                  </div>

                  <p className="text-sm sm:text-[15px] leading-relaxed text-lavender whitespace-pre-line">
                    {chunk.text}
                  </p>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* 5. Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded border border-cobalt bg-cobalt/80 text-white text-sm font-medium hover:bg-cobalt hover:border-mist hover:shadow-mist-glow-sm hover:-translate-y-0.5 transition-all"
        >
          <RefreshIcon className="w-4 h-4" />
          <span>Analyze another</span>
        </button>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleCopySummary}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded border border-indigo bg-ink-soft text-lavender text-sm hover:border-cobalt hover:text-white hover:-translate-y-0.5 transition-all"
          >
            {copied ? <CheckIcon className="w-4 h-4 text-mist" /> : <CopyIcon className="w-4 h-4" />}
            <span>{copied ? 'Summary copied' : 'Copy summary'}</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadJson}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded border border-indigo bg-ink-soft text-lavender text-sm hover:border-cobalt hover:text-white hover:-translate-y-0.5 transition-all"
          >
            <DownloadIcon className="w-4 h-4" />
            <span>Download report (JSON)</span>
          </button>
        </div>
      </div>

      {/* 6. Permanent Disclaimer */}
      <p className="text-xs text-periwinkle border-t border-indigo/70 pt-4 leading-relaxed">
        This is a probabilistic estimate, not proof. Do not use it as the sole basis for accusing
        anyone.
      </p>
    </motion.div>
  );
}

