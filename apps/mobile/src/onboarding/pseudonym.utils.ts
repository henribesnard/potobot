export function sanitizePseudonym(value: string): string {
  return value
    .replace(/[^a-zA-Z0-9À-ÖØ-öø-ÿ _-]/g, '')
    .replace(/\s+/g, ' ')
    .trimStart()
    .slice(0, 20);
}

export function buildUsername(pseudonym: string): string {
  return pseudonym
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9 _-]/g, '')
    .trim()
    .replace(/\s+/g, '_')
    .slice(0, 20);
}
