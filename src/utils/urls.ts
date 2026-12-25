import { ScraperError } from './errors';

export function buildSafeSourceUrl(baseUrl: string, path: string): string {
  let parsedBase: URL;
  try {
    parsedBase = new URL(baseUrl);
  } catch {
    throw new ScraperError('INTERNAL_ERROR', 'URL base da fonte mal configurada.', 500);
  }

  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  const target = new URL(cleanPath, parsedBase.origin);

  if (target.origin !== parsedBase.origin) {
    throw new ScraperError('INVALID_PARAMETER', 'Destino fora do domínio autorizado.', 400);
  }

  return target.toString();
}

export function isAllowedStreamUrl(candidateUrl: string, sourceBaseUrl: string): boolean {
  try {
    const url = new URL(candidateUrl);
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return false;
    const host = url.hostname.toLowerCase();
    if (host === 'localhost' || host === '127.0.0.1' || host.startsWith('192.168.') || host.startsWith('10.')) {
      return false;
    }
    const baseHost = new URL(sourceBaseUrl).hostname.toLowerCase();
    return Boolean(host && baseHost);
  } catch {
    return false;
  }
}
