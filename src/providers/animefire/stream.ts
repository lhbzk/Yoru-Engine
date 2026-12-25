
import * as cheerio from 'cheerio';
import { StreamResponse, VideoSource } from '../../types';
import { ScraperError } from '../../utils/errors';
import { buildSafeSourceUrl, isAllowedStreamUrl } from '../../utils/urls';
import { parseLanguagesFromText } from '../../services/language';

const DEFAULT_HEADERS = {
  'User-Agent':
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36',
  Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8'
};

export async function fetchAuthorizedStream(
  baseUrl: string,
  episodeId: string,
  allowedHosts = ''
): Promise<StreamResponse> {
  const cleanEpId = decodeURIComponent(episodeId).replace(/^\/+|\/+$/g, '');
  const pageUrl = buildSafeSourceUrl(baseUrl, `/animes/${cleanEpId}`);

  let pageRes: Response;

  try {
    pageRes = await fetch(pageUrl, {
      headers: { ...DEFAULT_HEADERS, Referer: baseUrl },
      redirect: 'follow'
    });
  } catch {
    throw new ScraperError(
      'SOURCE_UNAVAILABLE',
      'Não foi possível acessar a página do episódio.',
      502
    );
  }

  if (pageRes.status === 404) {
    throw new ScraperError(
      'EPISODE_NOT_FOUND',
      `Episódio '${cleanEpId}' não existe.`,
      404
    );
  }

  if (!pageRes.ok) {
    throw new ScraperError(
      'SOURCE_UNAVAILABLE',
      `Fonte retornou HTTP ${pageRes.status}.`,
      502
    );
  }

  const html = await pageRes.text();
  const $ = cheerio.load(html);

  const pageTitle = $('h1').first().text();
  const langs = parseLanguagesFromText(pageTitle, 'animefire');
  const primaryLang = langs.find((language) => language.verified)?.code;

  const videoApiAttr = $('video#my-video').attr('data-video-src');

  if (videoApiAttr) {
    let videoApiUrl: string;

    try {
      videoApiUrl = new URL(videoApiAttr, pageUrl).toString();
    } catch {
      throw new ScraperError(
        'STREAM_UNAVAILABLE',
        'Endpoint de mídia inválido.',
        403
      );
    }

    if (!isAllowedStreamUrl(videoApiUrl, baseUrl, allowedHosts)) {
      throw new ScraperError(
        'STREAM_UNAVAILABLE',
        'Endpoint de mídia fora dos domínios permitidos.',
        403
      );
    }

    const apiRes = await fetch(videoApiUrl, {
      headers: { ...DEFAULT_HEADERS, Referer: pageUrl },
      redirect: 'error'
    });

    if (!apiRes.ok) {
      throw new ScraperError(
        'STREAM_UNAVAILABLE',
        'Fonte de reprodução indisponível no momento.',
        502
      );
    }

    const json = (await apiRes.json()) as {
      data?: Array<{ src?: string; label?: string }>;
    };

    const sources: VideoSource[] = (json.data || [])
      .filter(
        (item): item is { src: string; label?: string } =>
          Boolean(
            item.src &&
            isAllowedStreamUrl(item.src, baseUrl, allowedHosts)
          )
      )
      .map((item) => ({
        url: item.src,
        quality: item.label || 'auto',
        type: item.src.includes('.m3u8') ? 'hls' : 'mp4',
        ...(primaryLang ? { language: primaryLang } : {}),
        headers: { Referer: baseUrl }
      }));

    if (sources.length === 0) {
      throw new ScraperError(
        'STREAM_UNAVAILABLE',
        'Nenhuma fonte de vídeo autorizada encontrada.',
        404
      );
    }

    return { type: 'direct', sources };
  }

  const iframeSrc = $('iframe').first().attr('src');

  if (iframeSrc) {
    let iframeUrl: string;

    try {
      iframeUrl = new URL(iframeSrc, pageUrl).toString();
    } catch {
      throw new ScraperError(
        'STREAM_UNAVAILABLE',
        'Endereço do player inválido.',
        403
      );
    }

    if (isAllowedStreamUrl(iframeUrl, baseUrl, allowedHosts)) {
      return {
        type: 'embed',
        sources: [
          {
            url: iframeUrl,
            quality: 'auto',
            type: 'embed',
            ...(primaryLang ? { language: primaryLang } : {})
          }
        ]
      };
    }
  }

  throw new ScraperError(
    'STREAM_UNAVAILABLE',
    'O episódio não possui fonte de reprodução autorizada disponível.',
    404
  );
}
