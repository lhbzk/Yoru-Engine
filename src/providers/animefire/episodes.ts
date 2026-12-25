import * as cheerio from 'cheerio';
import { EpisodeDetailResponse, EpisodeItem, EpisodesListResponse } from '../../types';
import { ScraperError } from '../../utils/errors';
import { buildSafeSourceUrl } from '../../utils/urls';
import { extractEpisodeNumber, normalizeWhitespace } from '../../services/normalization';
import { parseLanguagesFromText } from '../../services/language';

const DEFAULT_HEADERS = {
  'User-Agent':
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36',
  Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8'
};

export function parseEpisodesListHtml(html: string, animeId: string, baseUrl: string): EpisodesListResponse {
  const $ = cheerio.load(html);
  const title = normalizeWhitespace($('h1.quicksand400, h1').first().text());

  if (!title) {
    throw new ScraperError('HTML_STRUCTURE_CHANGED', 'Estrutura HTML de episódios não reconhecida.', 502);
  }

  const animeLangContext = `${title} ${$('div.sub_animepage_infos').text()}`;
  const defaultLanguages = parseLanguagesFromText(animeLangContext);

  const episodes: EpisodeItem[] = [];
  const seenEpisodeIds = new Set<string>();

  $('a.lEp').each((_, el) => {
    const epRawTitle = normalizeWhitespace($(el).text());
    const epHref = $(el).attr('href');
    if (!epHref) return;

    const fullUrl = epHref.startsWith('http') ? epHref : buildSafeSourceUrl(baseUrl, epHref);
    const pathname = new URL(fullUrl).pathname;
    const episodeId = pathname.replace(/^\/animes\//, '').replace(/^\/+|\/+$/g, '');

    if (!episodeId || seenEpisodeIds.has(episodeId)) return;
    seenEpisodeIds.add(episodeId);

    const number = extractEpisodeNumber(epRawTitle || episodeId);
    const epLanguages = epRawTitle ? parseLanguagesFromText(`${title} ${epRawTitle}`) : defaultLanguages;

    const thumbEl = $(el).find('img').first();
    const rawThumb = thumbEl.attr('data-src') || thumbEl.attr('src') || null;
    const thumbnail = rawThumb
      ? rawThumb.startsWith('http')
        ? rawThumb
        : buildSafeSourceUrl(baseUrl, rawThumb)
      : null;

    episodes.push({
      number,
      title: epRawTitle,
      episodeId,
      languages: epLanguages,
      thumbnail,
      sourceUrl: fullUrl
    });
  });

  return {
    animeId,
    title,
    totalEpisodes: episodes.length,
    episodes
  };
}

export async function fetchAnimeFireEpisodes(baseUrl: string, animeId: string): Promise<EpisodesListResponse> {
  const cleanId = animeId.replace(/^\/+|\/+$/g, '');
  const targetUrl = buildSafeSourceUrl(baseUrl, `/animes/${cleanId}`);

  let response: Response;
  try {
    response = await fetch(targetUrl, {
      headers: { ...DEFAULT_HEADERS, Referer: baseUrl },
      redirect: 'follow'
    });
  } catch {
    throw new ScraperError('SOURCE_UNAVAILABLE', 'Falha de rede ao consultar lista de episódios.', 502);
  }

  if (response.status === 404) {
    throw new ScraperError('ANIME_NOT_FOUND', `Anime '${cleanId}' não encontrado.`, 404);
  }

  if (!response.ok) {
    throw new ScraperError('SOURCE_UNAVAILABLE', `Erro HTTP ${response.status} ao obter episódios.`, 502);
  }

  const html = await response.text();
  return parseEpisodesListHtml(html, cleanId, baseUrl);
}

export async function fetchAnimeFireEpisodeDetail(
  baseUrl: string,
  episodeId: string
): Promise<EpisodeDetailResponse> {
  const cleanEpId = decodeURIComponent(episodeId).replace(/^\/+|\/+$/g, '');
  const parts = cleanEpId.split('/');
  const animeId = parts[0] || cleanEpId;
  const targetUrl = buildSafeSourceUrl(baseUrl, `/animes/${cleanEpId}`);

  let response: Response;
  try {
    response = await fetch(targetUrl, {
      headers: { ...DEFAULT_HEADERS, Referer: baseUrl },
      redirect: 'follow'
    });
  } catch {
    throw new ScraperError('SOURCE_UNAVAILABLE', 'Falha de rede ao consultar detalhes do episódio.', 502);
  }

  if (response.status === 404) {
    throw new ScraperError('EPISODE_NOT_FOUND', `Episódio '${cleanEpId}' não encontrado.`, 404);
  }

  if (!response.ok) {
    throw new ScraperError('SOURCE_UNAVAILABLE', `Erro HTTP ${response.status} no episódio.`, 502);
  }

  const html = await response.text();
  const $ = cheerio.load(html);

  const pageTitle = normalizeWhitespace($('h1.quicksand400, h1').first().text());
  if (!pageTitle) {
    throw new ScraperError('HTML_STRUCTURE_CHANGED', 'Página do episódio sem título identificável.', 502);
  }

  const number = extractEpisodeNumber(pageTitle || cleanEpId);
  const languages = parseLanguagesFromText(pageTitle);
  const poster = $('video#my-video').attr('poster') || null;
  const thumbnail = poster
    ? poster.startsWith('http')
      ? poster
      : buildSafeSourceUrl(baseUrl, poster)
    : null;

  return {
    episodeId: cleanEpId,
    animeId,
    number,
    title: pageTitle,
    languages,
    thumbnail,
    sourceUrl: targetUrl
  };
}
