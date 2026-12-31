const URL_REGEX = /^(|https?:\/\/[^\s]{1,290}|\/assets\/[^\s]{1,240})$/;
const MEDIA_URL_REGEX = /^(|https?:\/\/[^\s]{1,490}|\/assets\/[^\s]{1,240}|\/src\/assets\/[^\s]{1,200})$/;
const EMAIL_REGEX = /^(|[^@\s]+@[^@\s]+\.[^@\s]+)$/;
const ID_REGEX = /^[a-zA-Z0-9_-]{1,128}$/;

export function isSafeHref(url: string): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  return /^https?:\/\/[^\s]+$/i.test(trimmed) || /^\/assets\/[^\s]+$/i.test(trimmed);
}

export function isValidDocumentId(id: string): boolean {
  return ID_REGEX.test(id);
}

export function clampString(value: string, maxLen: number): string {
  return value.trim().slice(0, maxLen);
}

export function sanitizeStringList(raw: string[], maxItems: number, maxLen = 300): string[] {
  return raw
    .map((entry) => entry.trim().slice(0, maxLen))
    .filter(Boolean)
    .slice(0, maxItems);
}

export function parseMultilineList(text: string, maxItems: number): string[] {
  return sanitizeStringList(text.split('\n'), maxItems);
}

export function parseCommaList(text: string, maxItems: number): string[] {
  return sanitizeStringList(text.split(','), maxItems);
}

export function validateOptionalUrl(url: string, label: string): string | null {
  const trimmed = url.trim();
  if (!trimmed) return null;
  if (trimmed.length > 300 || !URL_REGEX.test(trimmed)) {
    return `${label} must start with https:// or http:// and contain no spaces.`;
  }
  return null;
}

export function validateOptionalMediaUrl(url: string, label: string): string | null {
  const trimmed = url.trim();
  if (!trimmed) return null;
  if (trimmed.length > 500 || !MEDIA_URL_REGEX.test(trimmed)) {
    return `${label} must be a valid https:// URL or local asset path.`;
  }
  return null;
}

export function validateOptionalEmail(email: string): string | null {
  const trimmed = email.trim();
  if (!trimmed) return null;
  if (trimmed.length > 160 || !EMAIL_REGEX.test(trimmed)) {
    return 'Please enter a valid email address.';
  }
  return null;
}

export function createSlugId(prefix: string): string {
  const cleanPrefix = prefix.replace(/[^a-zA-Z0-9]/g, '').toLowerCase().slice(0, 12) || 'item';
  const rand = Math.random().toString(36).slice(2, 8);
  return `${cleanPrefix}-${Date.now().toString(36)}-${rand}`.slice(0, 64);
}
