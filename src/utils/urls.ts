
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
  const hostname = host.toLowerCase().replace(/\.$/, '');

  if (
    !hostname ||
    hostname === 'localhost' ||
    hostname.endsWith('.localhost') ||
    hostname.endsWith('.local') ||
    hostname.endsWith('.internal') ||
    hostname.includes(':') ||
    /^\d{1,3}(\.\d{1,3}){3}$/.test(hostname)
  ) {
    return false;
  }

  if (!hostname.includes('.')) {
    return false;
  }

  const labels = hostname.split('.');

  return labels.every(
    (label) =>
      label.length > 0 &&
      label.length <= 63 &&
      /^[a-z0-9-]+$/i.test(label) &&
      !label.startsWith('-') &&
      !label.endsWith('-')
  );
}

export function isAllowedStreamUrl(
  candidateUrl: string,
  sourceBaseUrl: string,
  _allowedHosts = ''
): boolean {
  try {
    const url = new URL(candidateUrl);
    const base = new URL(sourceBaseUrl);

    if (
      base.protocol !== 'https:' ||
      url.protocol !== 'https:' ||
      url.username ||
      url.password
    ) {
      return false;
    }

    return isValidPublicHostname(url.hostname);
  } catch {
    return false;
  }
}
