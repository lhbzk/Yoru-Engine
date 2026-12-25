import * as cheerio from 'cheerio';
import { AnimeDetails } from '../../types';
import { ScraperError } from '../../utils/errors';
import { buildSafeSourceUrl } from '../../utils/urls';
import { normalizeWhitespace } from '../../services/normalization';
import { parseLanguagesFromText } from '../../services/language';

const DEFAULT_HEADERS = {
  'User-Agent':
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36',
  Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8'
};

export function parseAnimeDetailsHtml(html: string, id: string, sourceUrl: string, baseUrl: string): AnimeDetails {
  const $ = cheerio.load(html);

  const title = normalizeWhitespace($('h1.quicksand400, h1').first().text());
  if (!title) {
    throw new ScraperError(
      'HTML_STRUCTURE_CHANGED',
      'Não foi possível localizar o título principal na página do anime.',
      502
    );
  }

  const altTitleRaw = normalizeWhitespace($('h6.text-gray, .anime-alt-title').first().text());
  const alternativeTitles = altTitleRaw
    ? altTitleRaw.split(/[,;/]/).map((s) => s.trim()).filter(Boolean)
    : [];

  const imgEl = $('div.sub_animepage_img img, img.img-fluid').first();
  const rawImg = imgEl.attr('data-src') || imgEl.attr('src') || null;
  const coverImage = rawImg
    ? rawImg.startsWith('http')
      ? rawImg
      : buildSafeSourceUrl(baseUrl, rawImg)
    : null;

  const synopsis = normalizeWhitespace($('div.divSinopse span, div.divSinopse p, .sinopse').first().text());

  const genres: string[] = [];
  $('a.spanGeneros, .genres a').each((_, el) => {
    const g = normalizeWhitespace($(el).text());
    if (g && !genres.includes(g)) genres.push(g);
  });

  let releaseYear: number | null = null;
  let season: string | null = null;
  let status: string | null = null;
  let japaneseTitle: string | null = null;

  $('div.animeInfo, .info-item, span.spanAnimeInfo').each((_, el) => {
    const text = $(el).text().trim();
    if (/ano/i.test(text)) {
      const yearMatch = text.match(/(19\d{2}|20\d{2})/);
      if (yearMatch) releaseYear = Number(yearMatch[1]);
    }
    if (/temporada/i.test(text)) {
      season = normalizeWhitespace(text.replace(/temporada\s*:?/i, ''));
    }
    if (/status/i.test(text)) {
      status = normalizeWhitespace(text.replace(/status\s*:?/i, ''));
    }
    if (/japon[eê]s|original/i.test(text)) {
      japaneseTitle = normalizeWhitespace(text.replace(/japon[eê]s\s*:?|original\s*:?/i, ''));
    }
  });

  const episodeLinks = $('a.lEp');
  const totalEpisodes = episodeLinks.length > 0 ? episodeLinks.length : null;

  const pageLanguageContext = `${title} ${$('div.sub_animepage_infos').text()}`;
  const languages = parseLanguagesFromText(pageLanguageContext);

  return {
    id,
    title,
    alternativeTitles,
    japaneseTitle,
    coverImage,
    synopsis,
    genres,
    releaseYear,
    season,
    totalEpisodes,
    status,
    languages,
    sourceUrl
  };
}

export async function fetchAnimeFireDetails(baseUrl: string, id: string): Promise<AnimeDetails> {
  const cleanId = id.replace(/^\/+|\/+$/g, '');
  const targetUrl = buildSafeSourceUrl(baseUrl, `/animes/${cleanId}`);

  let response: Response;
  try {
    response = await fetch(targetUrl, {
      headers: { ...DEFAULT_HEADERS, Referer: baseUrl },
      redirect: 'follow'
    });
  } catch {
    throw new ScraperError('SOURCE_UNAVAILABLE', 'Falha de rede ao consultar detalhes do anime.', 502);
  }

  if (response.status === 404) {
    throw new ScraperError('ANIME_NOT_FOUND', `Anime '${cleanId}' não encontrado na fonte.`, 404);
  }

  if (!response.ok) {
    throw new ScraperError('SOURCE_UNAVAILABLE', `Erro HTTP ${response.status} ao obter anime.`, 502);
  }

  const html = await response.text();
  return parseAnimeDetailsHtml(html, cleanId, targetUrl, baseUrl);
}
