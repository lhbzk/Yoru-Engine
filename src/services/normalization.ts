export function normalizeSearchSlug(query: string): string {
  return query
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-');
}

export function normalizeWhitespace(value: string | undefined | null): string | null {
  if (!value) return null;
  const cleaned = value.replace(/\s+/g, ' ').trim();
  return cleaned.length > 0 ? cleaned : null;
}

export function extractEpisodeNumber(rawText: string): number | string {
  const match = rawText.match(/(?:epis[oó]dio|ep\.?)\s*(\d+(?:\.\d+)?)/i);
  if (match && match[1]) {
    const parsed = Number(match[1]);
    return Number.isNaN(parsed) ? match[1] : parsed;
  }
  const trailingNumber = rawText.match(/(\d+(?:\.\d+)?)\s*$/);
  if (trailingNumber && trailingNumber[1]) {
    return Number(trailingNumber[1]);
  }
  return rawText.trim() || 0;
}
