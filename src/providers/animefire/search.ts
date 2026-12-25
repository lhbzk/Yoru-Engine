import * as cheerio from 'cheerio';
import { SearchResultItem } from '../../types';
import { ScraperError } from '../../utils/errors';
import { buildSafeSourceUrl } from '../../utils/urls';
import { normalizeSearchSlug, normalizeWhitespace } from '../../services/normalization';
import { parseLanguagesFromText } from '../../services/language';

const DEFAULT_HEADERS = {
  'User-Agent':
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36',
  Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
  'Accept-Language': 'pt-BR,pt;q=0.9,en;q=0.8'
};

export function parseSearchHtml(html: string, baseUrl: string): SearchResultItem[] {
  const $ = cheerio.load(html);
  const seenIds = new Set<string>();
  const results: SearchResultItem[] = [];

  const cards = $('article.cardUltimosEps, div.divCardUltimosEps, div.card');

  cards.each((_, el) => {
    const anchor = $(el).find('a').first();
    const href = anchor.attr('href');

    const rawTitle =
      $(el).find('h3.animeTitle').text() ||
      $(el).find('.card-title').text() ||
      anchor.attr('title') ||
      '';

    const title = normalizeWhitespace(rawTitle);

    if (!href || !title) return;

    const fullUrl = href.startsWith('http')
      ? href
      : buildSafeSourceUrl(baseUrl, href);

    const segments = new URL(fullUrl).pathname.split('/').filter(Boolean);
    const id = segments[segments.length - 1];

    if (!id || seenIds.has(id)) return;

    seenIds.add(id);

    const imgEl = $(el).find('img').first();
    const rawImg = imgEl.attr('data-src') || imgEl.attr('src') || null;

    const image = rawImg
      ? rawImg.startsWith('http')
        ? rawImg
        : buildSafeSourceUrl(baseUrl, rawImg)
      : null;

    const badgeText = $(el).text();

    const languages = parseLanguagesFromText(
      `${title} ${badgeText}`,
      'animefire'
    );

    results.push({
      id,
      title,
      alternativeTitles: [],
      image,
      sourceUrl: fullUrl,
      languages
    });
  });

  return results;
}

export async function searchAnimeFire(
  baseUrl: string,
  query: string,
  page: number
): Promise<SearchResultItem[]> {
  const slug = normalizeSearchSlug(query);

  if (!slug) {
    throw new ScraperError(
      'INVALID_PARAMETER',
      'Termo de busca inválido após normalização.',
      400
    );
  }

  const path =
    page > 1
      ? `/pesquisar/${encodeURIComponent(slug)}/${page}`
      : `/pesquisar/${encodeURIComponent(slug)}`;

  const targetUrl = buildSafeSourceUrl(baseUrl, path);

  let response: Response;

  try {
    response = await fetch(targetUrl, {
      headers: { ...DEFAULT_HEADERS, Referer: baseUrl },
      redirect: 'follow'
    });
  } catch {
    throw new ScraperError(
      'SOURCE_UNAVAILABLE',
      'Não foi possível conectar à fonte.',
      502
    );
  }

  if (response.status === 404) {
    return [];
  }

  if (!response.ok) {
    throw new ScraperError(
      'SOURCE_UNAVAILABLE',
      `A fonte respondeu com status HTTP ${response.status}.`,
      502
    );
  }

  const html = await response.text();

  if (!html || html.length < 200) {
    throw new ScraperError(
      'HTML_STRUCTURE_CHANGED',
      'Resposta HTML incompleta recebida da fonte.',
      502
    );
  }

  return parseSearchHtml(html, baseUrl);
}
