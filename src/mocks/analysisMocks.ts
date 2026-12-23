import { AnalysisApiError, type AnalysisResult, type Chunk, type Verdict } from '../lib/api';
import { ACCEPTED_EXTENSIONS, MAX_FILE_SIZE_BYTES, MIN_WORDS } from '../lib/constants';

export type MockScenarioOverride =
  | 'auto'
  | 'likely_ai'
  | 'uncertain'
  | 'no_strong_signal'
  | 'too_short'
  | 'unreadable_file'
  | 'unsupported_type'
  | 'too_large'
  | 'server_error';

let scenarioOverride: MockScenarioOverride = 'auto';

export function setMockScenarioOverride(mode: MockScenarioOverride): void {
  scenarioOverride = mode;
}

export function getMockScenarioOverride(): MockScenarioOverride {
  return scenarioOverride;
}

export interface ExampleSample {
  id: 'ai' | 'human' | 'mixed';
  label: string;
  description: string;
  text: string;
}

export const EXAMPLE_SAMPLES: ExampleSample[] = [
  {
    id: 'ai',
    label: 'Synthetic essay',
    description: 'Uniform cadence and elevated transition density',
    text: `In the contemporary digital landscape, the proliferation of algorithmic decision-making systems has fundamentally reshaped how institutions evaluate complex information. Across sectors ranging from municipal governance to higher education, automated pipelines promise unprecedented consistency, scalability, and operational efficiency. However, beneath these compelling advantages lies a nuanced tapestry of structural challenges that warrant careful examination.

First and foremost, algorithmic systems frequently operate as opaque black boxes, rendering their internal weighting mechanisms inaccessible to the individuals most affected by their outputs. When an automated model assigns a risk tier or categorizes a written submission, stakeholders are often presented with a polished numerical score devoid of contextual explanation. Consequently, establishing meaningful accountability requires deliberate institutional safeguards, transparent validation protocols, and human-in-the-loop oversight.

Furthermore, the training corpora underlying modern language models inevitably reflect historical patterns, stylistic conventions, and statistical regularities. As synthetic text becomes increasingly indistinguishable from polished editorial prose on a surface level, evaluators must rely on calibrated statistical signals rather than intuitive guesswork. Ultimately, integrating automated detection tools responsibly demands a balanced framework that pairs quantitative rigor with principled human judgment, ensuring that technological efficiency never supersedes fairness, due process, and intellectual integrity.`,
  },
  {
    id: 'human',
    label: 'Human field notes',
    description: 'Irregular rhythm, concrete detail, personal voice',
    text: `By the time the ferry cleared the breakwater at six-fifteen, the harbor fog had settled so low we could hear the bell buoy long before its rusted frame drifted out of the grey. My notebook was already damp at the corners. Every autumn I tell myself I will buy a waterproof cover, and every autumn I forget until my pen starts skipping across wet paper.

The captain—who had spent thirty-two winters running supplies between the outer islands—kept one hand on the brass telegraph and the other wrapped around a chipped enamel mug of burnt coffee. He did not bother checking the radar until we passed the sunken timber pilings off Cormorant Point. "Tide runs crooked here after a southwesterly," he muttered, nodding toward a line of kelp swirling backward against the hull.

When we finally tied up at the stone pier, three kids on bicycles were waiting by the fish shed, arguing loudly over whose turn it was to haul the mail sack up the hill. Nothing about the morning felt orderly or rehearsed. Even the gulls stayed quiet until someone dropped a crate of salt herring on the planks, and then the whole cove broke into sudden, ragged motion.`,
  },
  {
    id: 'mixed',
    label: 'Mixed revision',
    description: 'Human draft blended with AI-generated middle sections',
    text: `Our seminar spent four weeks reading nineteenth-century maritime logbooks in the basement archive, squinting at faded iron-gall ink that smelled faintly of damp wool and cellar dust. Half the entries were little more than barometer readings and torn sails, yet tucked between storm tallies were sharp, impatient marginal notes from second mates annoyed with the ship's biscuit or the slow pace off Cape Horn.

In addition to their historical value, these archival artifacts provide a comprehensive framework for analyzing how pre-industrial crews documented environmental volatility. Through systematic digitization and structured metadata extraction, contemporary researchers can uncover recurring patterns in weather reporting, navigational adaptation, and supply-chain resilience. Moreover, cross-referencing logbook entries with modern meteorological datasets facilitates robust empirical verification across multi-decade intervals.

Still, numbers on a spreadsheet only take you so far when you are trying to understand why a twenty-year-old clerk drew a tiny ink sketch of an albatross beside a latitude table. Maybe he was bored during a calm week in the doldrums, or maybe he simply wanted proof that something alive had crossed the horizon. Those small, unguarded interruptions are what keep the archive stubbornly human.`,
  },
];

const THRESHOLD = 0.42;
const MODEL_VERSION = 'deberta-v3-jocasta-mock-1.0';

function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

function makeRequestId(): string {
  const hex = Math.random().toString(16).slice(2, 10);
  return `req_${hex}`;
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function buildChunksFromText(
  rawText: string,
  targetVerdict: Verdict
): { chunks: Chunk[]; median: number; max: number; shareFlagged: number } {
  const words = rawText.trim().split(/\s+/);
  // Target 6-10 chunks for short-to-medium demo texts, or ~100 words per chunk for longer texts
  const chunkWordTarget =
    words.length > 700 ? 100 : Math.max(28, Math.ceil(words.length / 6));
  const segments: string[] = [];

  for (let i = 0; i < words.length; i += chunkWordTarget) {
    const slice = words.slice(i, i + chunkWordTarget);
    if (slice.length < 18 && segments.length > 0) {
      segments[segments.length - 1] = `${segments[segments.length - 1]} ${slice.join(' ')}`;
    } else {
      segments.push(slice.join(' '));
    }
  }

  const aiPatterns =
    /\b(furthermore|moreover|consequently|ultimately|landscape|tapestry|proliferation|comprehensive|framework|facilitates|methodology|paradigm|delve|first and foremost|in conclusion|in addition)\b/gi;

  const chunks: Chunk[] = segments.map((seg, idx) => {
    const matches = (seg.match(aiPatterns) ?? []).length;
    let margin: number;

    if (targetVerdict === 'likely_ai') {
      margin = 0.58 + ((idx * 13) % 22) / 100 + Math.min(0.1, matches * 0.03);
      if (segments.length >= 5 && idx === segments.length - 1 && matches === 0) {
        margin = 0.46;
      }
    } else if (targetVerdict === 'no_strong_signal') {
      margin = 0.08 + ((idx * 11) % 21) / 100;
    } else {
      // Mixed / uncertain: human edges (0.16..0.28), borderline or flagged middle sections
      const isMiddle = idx > 0 && idx < segments.length - 1;
      if (matches > 0) {
        margin = 0.56 + ((idx * 9) % 16) / 100;
      } else if (isMiddle && idx % 2 === 0) {
        margin = 0.44 + ((idx * 5) % 9) / 100;
      } else {
        margin = 0.19 + ((idx * 7) % 15) / 100;
      }
    }

    margin = Number(Math.min(0.95, Math.max(0.04, margin)).toFixed(2));
    const flagged = margin >= THRESHOLD;
    const cleanPreview = seg.length > 110 ? `${seg.slice(0, 107).trimEnd()}...` : seg;

    return {
      index: idx,
      margin,
      flagged,
      preview: cleanPreview,
      text: seg,
    };
  });

  const sorted = [...chunks].map((c) => c.margin).sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  const median =
    sorted.length % 2 === 0
      ? Number(((sorted[mid - 1] + sorted[mid]) / 2).toFixed(2))
      : sorted[mid];
  const max = Number(Math.max(...sorted).toFixed(2));
  const flaggedCount = chunks.filter((c) => c.flagged).length;
  const shareFlagged = Number((flaggedCount / chunks.length).toFixed(2));

  return { chunks, median, max, shareFlagged };
}

function inferScenarioFromText(text: string): Verdict {
  const lower = text.toLowerCase();
  if (lower.includes('digital landscape') || lower.includes('algorithmic decision-making')) {
    return 'likely_ai';
  }
  if (lower.includes('maritime logbooks') || lower.includes('environmental volatility')) {
    return 'uncertain';
  }
  if (lower.includes('cormorant point') || lower.includes('breakwater')) {
    return 'no_strong_signal';
  }

  const aiMarkers = [
    'furthermore',
    'moreover',
    'consequently',
    'ultimately',
    'comprehensive',
    'framework',
    'landscape',
    'tapestry',
    'proliferation',
    'facilitates',
    'delve',
    'paradigm',
    'first and foremost',
    'multifaceted',
  ];

  let hits = 0;
  for (const marker of aiMarkers) {
    if (lower.includes(marker)) hits += 1;
  }

  if (hits >= 3) return 'likely_ai';
  if (hits >= 1) return 'uncertain';
  return 'no_strong_signal';
}

export async function getMockAnalysis(input: {
  text?: string;
  file?: File;
}): Promise<AnalysisResult> {
  // Wait 2.4s to demonstrate the loading sequence cleanly
  await delay(2400);

  if (scenarioOverride === 'server_error') {
    throw new AnalysisApiError(
      'server_error',
      'Simulated server error: the scoring worker timed out before returning a result.'
    );
  }
  if (scenarioOverride === 'too_short') {
    throw new AnalysisApiError(
      'too_short',
      `Text is too short for a reliable estimate. Please provide at least ${MIN_WORDS} words.`
    );
  }
  if (scenarioOverride === 'unreadable_file') {
    throw new AnalysisApiError(
      'unreadable_file',
      'No extractable text was found in this document. Scanned PDFs or image-only pages cannot be analyzed without OCR.'
    );
  }
  if (scenarioOverride === 'unsupported_type') {
    throw new AnalysisApiError(
      'unsupported_type',
      'Unsupported file format. Please upload a .pdf, .docx, or .txt document.'
    );
  }
  if (scenarioOverride === 'too_large') {
    throw new AnalysisApiError(
      'too_large',
      'File exceeds the 10 MB upload limit. Please shorten or split the document.'
    );
  }

  let extractedText = input.text ?? '';

  if (input.file) {
    const fileName = input.file.name.toLowerCase();
    const ext = fileName.slice(fileName.lastIndexOf('.'));
    if (!ACCEPTED_EXTENSIONS.includes(ext as (typeof ACCEPTED_EXTENSIONS)[number])) {
      throw new AnalysisApiError(
        'unsupported_type',
        'Unsupported file format. Please upload a .pdf, .docx, or .txt document.'
      );
    }
    if (input.file.size > MAX_FILE_SIZE_BYTES) {
      throw new AnalysisApiError(
        'too_large',
        'File exceeds the 10 MB upload limit. Please shorten or split the document.'
      );
    }
    if (fileName.includes('scanned') || fileName.includes('empty') || fileName.includes('corrupt')) {
      throw new AnalysisApiError(
        'unreadable_file',
        'No extractable text was found in this file. If this is a scanned PDF, run OCR before uploading.'
      );
    }

    if (ext === '.txt') {
      extractedText = await input.file.text();
    } else {
      // Phase 1 mock extraction for binary PDF / DOCX files
      if (fileName.includes('ai') || fileName.includes('synthetic')) {
        extractedText = EXAMPLE_SAMPLES[0].text;
      } else if (fileName.includes('mixed')) {
        extractedText = EXAMPLE_SAMPLES[2].text;
      } else {
        extractedText = EXAMPLE_SAMPLES[1].text;
      }
    }
  }

  const lower = extractedText.toLowerCase();
  if (lower.includes('trigger:error')) {
    throw new AnalysisApiError(
      'server_error',
      'The analysis service encountered an unexpected error while scoring chunks.'
    );
  }
  if (lower.includes('trigger:unreadable')) {
    throw new AnalysisApiError(
      'unreadable_file',
      'The uploaded document could not be parsed for readable English text.'
    );
  }

  const words = countWords(extractedText);
  if (words < MIN_WORDS) {
    throw new AnalysisApiError(
      'too_short',
      `Only ${words} words were found. At least ${MIN_WORDS} words are required for a meaningful chunk-level estimate.`
    );
  }

  const targetVerdict: Verdict =
    scenarioOverride === 'likely_ai' ||
    scenarioOverride === 'uncertain' ||
    scenarioOverride === 'no_strong_signal'
      ? scenarioOverride
      : inferScenarioFromText(extractedText);

  const { chunks, median, max, shareFlagged } = buildChunksFromText(extractedText, targetVerdict);

  let finalVerdict: Verdict = targetVerdict;
  if (scenarioOverride === 'auto' && targetVerdict !== 'uncertain') {
    if (median >= THRESHOLD + 0.08 && shareFlagged >= 0.5) {
      finalVerdict = 'likely_ai';
    } else if (median < THRESHOLD - 0.06 && shareFlagged < 0.25) {
      finalVerdict = 'no_strong_signal';
    } else {
      finalVerdict = targetVerdict;
    }
  }

  return {
    verdict: finalVerdict,
    words,
    chunks,
    median_margin: median,
    max_margin: max,
    share_flagged: shareFlagged,
    threshold: THRESHOLD,
    model_version: MODEL_VERSION,
    request_id: makeRequestId(),
  };
}

