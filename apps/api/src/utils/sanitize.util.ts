const UNSAFE_CHARACTERS = /[<>{}`$]/g;

function sanitizeBase(value: string): string {
  return value.replace(UNSAFE_CHARACTERS, '').trim();
}

export function sanitizeText(value: string): string {
  return sanitizeBase(value).replace(/\s{2,}/g, ' ');
}

export function sanitizeUsername(value: string): string {
  return sanitizeBase(value).replace(/\s+/g, '');
}

export function sanitizeEmail(value: string): string {
  return sanitizeBase(value).toLowerCase();
}
