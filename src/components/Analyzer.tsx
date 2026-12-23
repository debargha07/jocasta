import { useMemo, useRef, useState } from 'react';
import {
  analyze,
  AnalysisApiError,
  type AnalysisResult,
  type ApiError,
} from '../lib/api';
import { ACCEPTED_EXTENSIONS, MAX_FILE_SIZE_BYTES, MIN_WORDS } from '../lib/constants';
import {
  EXAMPLE_SAMPLES,
  getMockScenarioOverride,
  setMockScenarioOverride,
  type MockScenarioOverride,
} from '../mocks/analysisMocks';
import { EngravedSpinner } from './EngravedSpinner';
import {
  AlertIcon,
  CloseIcon,
  FileDocIcon,
  RefreshIcon,
  UploadIcon,
} from './Icons';
import { ResultView } from './ResultView';

type InputTab = 'paste' | 'upload';

function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function Analyzer() {
  const [activeTab, setActiveTab] = useState<InputTab>('paste');
  const [text, setText] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [dragActive, setDragActive] = useState(false);

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<ApiError | null>(null);

  const [devOpen, setDevOpen] = useState(false);
  const [mockMode, setMockMode] = useState<MockScenarioOverride>(() => getMockScenarioOverride());

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const pasteTabRef = useRef<HTMLButtonElement | null>(null);
  const uploadTabRef = useRef<HTMLButtonElement | null>(null);

  const wordCount = useMemo(() => countWords(text), [text]);
  const canSubmitPaste = wordCount >= MIN_WORDS;
  const canSubmitUpload = file !== null;
  const isMockEnabled = (import.meta.env.VITE_USE_MOCK ?? 'true') !== 'false';

  const handleMockChange = (mode: MockScenarioOverride) => {
    setMockMode(mode);
    setMockScenarioOverride(mode);
  };

  const validateAndAttachFile = (candidate: File | null) => {
    if (!candidate) return;
    setError(null);
    const lower = candidate.name.toLowerCase();
    const hasValidExt = ACCEPTED_EXTENSIONS.some((ext) => lower.endsWith(ext));
    if (!hasValidExt) {
      setFile(null);
      setError({
        code: 'unsupported_type',
        message: 'Unsupported file format. Please choose a .pdf, .docx, or .txt file.',
      });
      return;
    }
    if (candidate.size > MAX_FILE_SIZE_BYTES) {
      setFile(null);
      setError({
        code: 'too_large',
        message: `File size (${formatBytes(candidate.size)}) exceeds the 10 MB limit.`,
      });
      return;
    }
    setFile(candidate);
  };

  const runAnalysis = async (overrideInput?: { text?: string; file?: File }) => {
    setError(null);
    setLoading(true);
    try {
      const payload =
        overrideInput ?? (activeTab === 'paste' ? { text } : { file: file ?? undefined });
      const res = await analyze(payload);
      setResult(res);
    } catch (err) {
      if (err instanceof AnalysisApiError) {
        setError({ code: err.code, message: err.message });
      } else {
        setError({
          code: 'server_error',
          message: 'An unexpected error occurred while analysing the document.',
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setResult(null);
    setError(null);
  };

  const handleExampleClick = (sampleText: string) => {
    setActiveTab('paste');
    setFile(null);
    setResult(null);
    setError(null);
    setText(sampleText);
  };

  const handleTabKeyDown = (e: React.KeyboardEvent, tab: InputTab) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      const next: InputTab = tab === 'paste' ? 'upload' : 'paste';
      setActiveTab(next);
      setError(null);
      if (next === 'paste') {
        pasteTabRef.current?.focus();
      } else {
        uploadTabRef.current?.focus();
      }
    }
  };

  return (
    <div className="rounded-xl border border-indigo engraved-surface p-5 sm:p-8 shadow-mist-glow-sm">
      {result ? (
        <ResultView result={result} onReset={handleReset} />
      ) : loading ? (
        <EngravedSpinner />
      ) : (
        <div className="space-y-6">
          {/* Header & Tabs */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-indigo pb-5">
            <div>
              <h2 className="font-display text-xl sm:text-2xl text-white tracking-wide">
                Document Analyzer
              </h2>
              <p className="text-xs sm:text-sm text-periwinkle mt-1">
                Paste English prose or upload a document for chunk-level signal scoring.
              </p>
            </div>

            <div
              role="tablist"
              aria-label="Input method"
              className="inline-flex rounded-md border border-indigo bg-ink p-1 self-start sm:self-auto"
            >
              <button
                ref={pasteTabRef}
                type="button"
                role="tab"
                id="tab-paste"
                aria-selected={activeTab === 'paste'}
                aria-controls="panel-paste"
                tabIndex={activeTab === 'paste' ? 0 : -1}
                onClick={() => {
                  setActiveTab('paste');
                  setError(null);
                }}
                onKeyDown={(e) => handleTabKeyDown(e, 'paste')}
                className={`px-4 py-2 text-xs font-medium uppercase tracking-[0.12em] rounded transition-all ${
                  activeTab === 'paste'
                    ? 'bg-cobalt text-white shadow-mist-glow-sm'
                    : 'text-periwinkle hover:text-lavender'
                }`}
              >
                Paste text
              </button>
              <button
                ref={uploadTabRef}
                type="button"
                role="tab"
                id="tab-upload"
                aria-selected={activeTab === 'upload'}
                aria-controls="panel-upload"
                tabIndex={activeTab === 'upload' ? 0 : -1}
                onClick={() => {
                  setActiveTab('upload');
                  setError(null);
                }}
                onKeyDown={(e) => handleTabKeyDown(e, 'upload')}
                className={`px-4 py-2 text-xs font-medium uppercase tracking-[0.12em] rounded transition-all ${
                  activeTab === 'upload'
                    ? 'bg-cobalt text-white shadow-mist-glow-sm'
                    : 'text-periwinkle hover:text-lavender'
                }`}
              >
                Upload file
              </button>
            </div>
          </div>

          {/* Error Banner */}
          {error && (
            <div
              role="alert"
              aria-live="assertive"
              className="rounded-lg border border-mist/60 bg-midnight p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex items-start gap-3">
                <AlertIcon className="w-5 h-5 text-mist shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-white">
                    Unable to complete analysis ({error.code.replace('_', ' ')})
                  </p>
                  <p className="text-xs sm:text-sm text-lavender/85 mt-0.5">{error.message}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  if (activeTab === 'paste' && canSubmitPaste) {
                    runAnalysis();
                  } else if (activeTab === 'upload' && canSubmitUpload) {
                    runAnalysis();
                  } else {
                    setError(null);
                  }
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded border border-cobalt bg-cobalt/60 text-white text-xs font-medium uppercase tracking-wider hover:bg-cobalt hover:border-mist transition-colors shrink-0 self-start sm:self-center"
              >
                <RefreshIcon className="w-3.5 h-3.5" />
                <span>Retry</span>
              </button>
            </div>
          )}

          {/* Tab Panels */}
          {activeTab === 'paste' ? (
            <div
              role="tabpanel"
              id="panel-paste"
              aria-labelledby="tab-paste"
              className="space-y-4"
            >
              <div>
                <label htmlFor="analyzer-textarea" className="sr-only">
                  English text to analyze
                </label>
                <textarea
                  id="analyzer-textarea"
                  value={text}
                  onChange={(e) => {
                    setText(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="Paste an essay, article, or passage in English (at least 100 words)..."
                  className="w-full min-h-[220px] rounded-lg border border-indigo bg-ink-soft/90 p-4 text-sm sm:text-base text-lavender placeholder:text-periwinkle/60 focus:border-mist focus:outline-none resize-y leading-relaxed"
                />
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
                  <span
                    className={`font-mono ${
                      canSubmitPaste ? 'text-mist' : 'text-periwinkle'
                    }`}
                  >
                    {wordCount} {wordCount === 1 ? 'word' : 'words'}
                  </span>
                  <span className="text-periwinkle">
                    Minimum {MIN_WORDS} words for a reliable result
                  </span>
                </div>

                <button
                  type="button"
                  disabled={!canSubmitPaste}
                  onClick={() => runAnalysis()}
                  className={`inline-flex items-center justify-center px-6 py-3 rounded border text-sm font-medium tracking-wide transition-all ${
                    canSubmitPaste
                      ? 'border-cobalt bg-cobalt text-white hover:border-mist hover:shadow-mist-glow hover:-translate-y-0.5 cursor-pointer'
                      : 'border-indigo bg-midnight/60 text-periwinkle/60 cursor-not-allowed'
                  }`}
                >
                  Analyze
                </button>
              </div>
            </div>
          ) : (
            <div
              role="tabpanel"
              id="panel-upload"
              aria-labelledby="tab-upload"
              className="space-y-4"
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain"
                onChange={(e) => {
                  validateAndAttachFile(e.target.files?.[0] ?? null);
                  e.target.value = '';
                }}
                className="sr-only"
                id="analyzer-file-input"
              />

              <div
                role="button"
                tabIndex={0}
                aria-label="Upload a PDF, DOCX, or TXT file. Press Enter or Space to browse."
                onClick={() => fileInputRef.current?.click()}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    fileInputRef.current?.click();
                  }
                }}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragActive(true);
                }}
                onDragLeave={() => setDragActive(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragActive(false);
                  validateAndAttachFile(e.dataTransfer.files?.[0] ?? null);
                }}
                className={`min-h-[220px] rounded-lg border border-dashed flex flex-col items-center justify-center text-center p-6 cursor-pointer transition-all ${
                  dragActive
                    ? 'border-mist bg-cobalt/20 shadow-mist-glow-sm'
                    : 'border-cobalt bg-ink-soft/80 hover:border-mist hover:bg-midnight/60'
                }`}
              >
                <div className="w-12 h-12 rounded-full border border-indigo bg-navy flex items-center justify-center text-mist mb-4">
                  <UploadIcon className="w-6 h-6" />
                </div>
                <p className="text-sm sm:text-base font-medium text-white">
                  Drop your document here, or <span className="text-mist underline">browse</span>
                </p>
                <p className="text-xs text-periwinkle mt-2">
                  Accepted formats: <span className="font-mono text-lavender">.pdf</span>,{' '}
                  <span className="font-mono text-lavender">.docx</span>,{' '}
                  <span className="font-mono text-lavender">.txt</span> &middot; Max 10 MB
                </p>
              </div>

              {file && (
                <div className="flex items-center justify-between gap-3 rounded border border-cobalt/80 bg-midnight px-4 py-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <FileDocIcon className="w-5 h-5 text-mist shrink-0" />
                    <div className="min-w-0">
                      <p className="text-sm text-white truncate">{file.name}</p>
                      <p className="text-xs font-mono text-periwinkle">{formatBytes(file.size)}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setFile(null)}
                    aria-label={`Remove ${file.name}`}
                    className="p-1.5 rounded border border-indigo text-periwinkle hover:text-white hover:border-mist transition-colors"
                  >
                    <CloseIcon className="w-4 h-4" />
                  </button>
                </div>
              )}

              <div className="flex justify-end">
                <button
                  type="button"
                  disabled={!canSubmitUpload}
                  onClick={() => runAnalysis()}
                  className={`inline-flex items-center justify-center px-6 py-3 rounded border text-sm font-medium tracking-wide transition-all ${
                    canSubmitUpload
                      ? 'border-cobalt bg-cobalt text-white hover:border-mist hover:shadow-mist-glow hover:-translate-y-0.5 cursor-pointer'
                      : 'border-indigo bg-midnight/60 text-periwinkle/60 cursor-not-allowed'
                  }`}
                >
                  Analyze document
                </button>
              </div>
            </div>
          )}

          {/* Try an example row */}
          <div className="border-t border-indigo/80 pt-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="text-xs uppercase tracking-[0.14em] text-periwinkle mr-1">
                Try an example:
              </span>
              {EXAMPLE_SAMPLES.map((sample) => (
                <button
                  key={sample.id}
                  type="button"
                  onClick={() => handleExampleClick(sample.text)}
                  title={sample.description}
                  className="px-3 py-1.5 rounded border border-indigo bg-ink-soft text-xs text-lavender hover:border-mist hover:text-white transition-colors"
                >
                  {sample.label}
                </button>
              ))}
            </div>

            {isMockEnabled && (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setDevOpen((prev) => !prev)}
                  className="text-[11px] font-mono uppercase tracking-wider text-periwinkle/80 hover:text-mist transition-colors"
                >
                  Mock mode: {mockMode}
                </button>

                {devOpen && (
                  <div className="mt-2 md:mt-0 md:absolute md:right-0 md:bottom-7 z-20 w-64 rounded-lg border border-cobalt bg-ink p-3 shadow-mist-glow-sm space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-mono uppercase tracking-wider text-mist">
                        Dev Scenario Override
                      </span>
                      <button
                        type="button"
                        onClick={() => setDevOpen(false)}
                        aria-label="Close mock controls"
                        className="text-periwinkle hover:text-white"
                      >
                        <CloseIcon className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <label htmlFor="mock-scenario-select" className="sr-only">
                      Mock scenario override
                    </label>
                    <select
                      id="mock-scenario-select"
                      value={mockMode}
                      onChange={(e) => handleMockChange(e.target.value as MockScenarioOverride)}
                      className="w-full rounded border border-indigo bg-navy px-2.5 py-1.5 text-xs font-mono text-white focus:border-mist focus:outline-none"
                    >
                      <option value="auto">auto (infer from input)</option>
                      <option value="likely_ai">verdict: likely_ai</option>
                      <option value="uncertain">verdict: uncertain</option>
                      <option value="no_strong_signal">verdict: no_strong_signal</option>
                      <option value="too_short">error: too_short</option>
                      <option value="unreadable_file">error: unreadable_file</option>
                      <option value="unsupported_type">error: unsupported_type</option>
                      <option value="too_large">error: too_large</option>
                      <option value="server_error">error: server_error</option>
                    </select>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

