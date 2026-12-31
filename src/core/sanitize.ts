import type { UserOmikujiInput } from '../types/omikuji';

export const ALLOWED_IMAGE_MIMES = Object.freeze({
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/webp': 'webp',
} as const);

export type AllowedImageMime = keyof typeof ALLOWED_IMAGE_MIMES;

export const INPUT_LIMITS = Object.freeze({
  name: 24,
  petName: 24,
  hobby: 36,
  note: 60,
});

export function sanitizeText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

export function sanitizeUserInput(raw: Partial<UserOmikujiInput> | undefined): UserOmikujiInput {
  if (!raw || typeof raw !== 'object') return {};
  const cleaned: UserOmikujiInput = {};
  const name = sanitizeText(raw.name, INPUT_LIMITS.name);
  const petName = sanitizeText(raw.petName, INPUT_LIMITS.petName);
  const hobby = sanitizeText(raw.hobby, INPUT_LIMITS.hobby);
  const note = sanitizeText(raw.note, INPUT_LIMITS.note);

  if (name) cleaned.name = name;
  if (petName) cleaned.petName = petName;
  if (hobby) cleaned.hobby = hobby;
  if (note) cleaned.note = note;
  return cleaned;
}

export function hasAnyUserInput(input: UserOmikujiInput): boolean {
  return Boolean(input.name || input.petName || input.hobby || input.note);
}

export function isAllowedImageMime(mime: unknown): mime is AllowedImageMime {
  return typeof mime === 'string' && Object.prototype.hasOwnProperty.call(ALLOWED_IMAGE_MIMES, mime);
}

export function decodeBase64ToBlob(base64Data: string, mimeType: string): Blob {
  if (!isAllowedImageMime(mimeType)) {
    throw new Error('UNSUPPORTED_MIME');
  }
  const cleaned = base64Data.replace(/\s+/g, '');
  if (!cleaned || cleaned.length % 4 !== 0 || !/^[A-Za-z0-9+/]+={0,2}$/.test(cleaned)) {
    throw new Error('INVALID_BASE64');
  }
  const binary = atob(cleaned);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type: mimeType });
}
