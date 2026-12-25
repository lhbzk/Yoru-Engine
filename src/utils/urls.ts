
import { ScraperError } from './errors';

export function buildSafeSourceUrl(baseUrl: string, path: string): string {
  let parsedBase: URL;

  try {
    parsedBase = new URL(baseUrl);
  } catch {
    throw new ScraperError(
      'INTERNAL_ERROR',
      'URL base da fonte mal configurada.',
      500
    );
  }

  if (parsedBase.protocol !== 'https:') {
    throw new ScraperError(
      'INTERNAL_ERROR',
      'A fonte precisa utilizar HTTPS.',
      500
    );
  }

  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  const target = new URL(cleanPath, parsedBase.origin);

  if (target.origin !== parsedBase.origin) {
    throw new ScraperError(
      'INVALID_PARAMETER',
      'Destino fora do domínio autorizado.',
      400
    );
  }

  return target.toString();
}

function isValidPublicHostname(host: string): boolean {
  if (
    !host ||
    host === 'localhost' ||
    host.endsWith('.localhost') ||
    host.endsWith('.local') ||
    host.includes(':') ||
    /^\d{1,3}(\.\d{1,3}){3}$/.test(host)
  ) {
    return false;
  }

  return host.includes('.');
}

export function isAllowedStreamUrl(
  candidateUrl: string,
  sourceBaseUrl: string,
  allowedHosts = ''
): boolean {
  try {
    const url = new URL(candidateUrl);
    const base = new URL(sourceBaseUrl);

    if (
      url.protocol !== 'https:' ||
      url.username ||
      url.password
    ) {
      return false;
    }

    const host = url.hostname.toLowerCase();
    const baseHost = base.hostname.toLowerCase();

    if (!isValidPublicHostname(host)) {
      return false;
    }

    const allowed = [
      baseHost,
      ...allowedHosts
        .split(',')
        .map((item) => item.trim().toLowerCase())
        .filter(Boolean)
    ];

    return allowed.some((allowedHost) => {
      const normalized = allowedHost.replace(/^\*\./, '');

      if (!isValidPublicHostname(normalized)) {
        return false;
      }

      return (
        host === normalized ||
        host.endsWith(`.${normalized}`)
      );
    });
  } catch {
    return false;
  }
}
