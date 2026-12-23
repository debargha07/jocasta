import { getMockAnalysis } from '../mocks/analysisMocks';

export type Verdict = 'likely_ai' | 'uncertain' | 'no_strong_signal';

export interface Chunk {
  index: number;
  margin: number;
  flagged: boolean;
  preview: string;
  text: string;
}

export interface AnalysisResult {
  verdict: Verdict;
  words: number;
  chunks: Chunk[];
  median_margin: number;
  max_margin: number;
  share_flagged: number; // 0..1
  threshold: number;
  model_version: string;
  request_id: string;
}

export interface ApiError {
  code: 'too_short' | 'unreadable_file' | 'unsupported_type' | 'too_large' | 'server_error';
  message: string;
}

export class AnalysisApiError extends Error implements ApiError {
  code: ApiError['code'];

  constructor(code: ApiError['code'], message: string) {
    super(message);
    this.name = 'AnalysisApiError';
    this.code = code;
  }
}

const ENV_USE_MOCK = (import.meta.env.VITE_USE_MOCK ?? 'true') !== 'false';
const ENV_API_URL = (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '');

let sessionApiOverride: string | null = null;

function resolveApiConfig(): { useMock: boolean; apiUrl: string } {
  if (typeof window !== 'undefined' && sessionApiOverride === null) {
    const param = new URLSearchParams(window.location.search).get('api')?.trim();
    if (param) {
      try {
        const parsed = new URL(param);
        const isSafe =
          parsed.protocol === 'https:' ||
          (parsed.protocol === 'http:' &&
            (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1'));
        if (isSafe) {
          sessionApiOverride = parsed.origin;
        }
      } catch {
        sessionApiOverride = '';
      }
    } else {
      sessionApiOverride = '';
    }
  }

  if (sessionApiOverride) {
    return { useMock: false, apiUrl: sessionApiOverride };
  }
  return { useMock: ENV_USE_MOCK, apiUrl: ENV_API_URL };
}

export function isMockModeActive(): boolean {
  return resolveApiConfig().useMock;
}

export async function analyze(input: { text?: string; file?: File }): Promise<AnalysisResult> {
  const { useMock, apiUrl } = resolveApiConfig();
  if (useMock) {
    return getMockAnalysis(input);
  }

  const formData = new FormData();
  if (input.file) {
    formData.append('file', input.file);
  } else if (input.text !== undefined) {
    formData.append('text', input.text);
  }

  let response: Response;
  try {
    response = await fetch(`${apiUrl}/api/analyze`, {
      method: 'POST',
      body: formData,
    });
  } catch {
    throw new AnalysisApiError(
      'server_error',
      'Unable to reach the analysis service. Please verify your connection and try again.'
    );
  }

  if (!response.ok) {
    let payload: Partial<ApiError> | null = null;
    try {
      payload = (await response.json()) as Partial<ApiError>;
    } catch {
      payload = null;
    }
    const code = payload?.code ?? 'server_error';
    const message =
      payload?.message ?? 'The analysis service returned an unexpected error. Please try again.';
    throw new AnalysisApiError(code, message);
  }

  return (await response.json()) as AnalysisResult;
}
