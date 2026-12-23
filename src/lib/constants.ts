export const APP_NAME = 'Jocasta';

export const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB
export const MIN_WORDS = 100;

export const ACCEPTED_EXTENSIONS = ['.pdf', '.docx', '.txt'] as const;
export const ACCEPTED_MIME_TYPES = [
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'text/plain',
] as const;

export const HERO_ALT =
  'Blindfolded figure holding a human brain and a circuit-board brain beneath the moon';

