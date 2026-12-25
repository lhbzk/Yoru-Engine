import { AnimeDetails } from '../types';

export interface KuhiCandidate {
  anilistId?: number;
  malId?: number;
  titleRomaji?: string;
  titleEnglish?: string;
  titleNative?: string;
  seasonYear?: number;
  format?: string;
  episodes?: number;
}

export interface MatchResult {
  matched: boolean;
  confidence: 'exact' | 'high' | 'ambiguous' | 'none';
  reason: string;
}

function cleanTitle(t: string): string {
  return t
    .toLowerCase()
    .replace(/\(dublado\)|\(legendado\)|dublado|legendado|todos os epis[oó]dios/gi, '')
    .replace(/[^a-z0-9\s]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function matchWithKuhiMetadata(scraperAnime: AnimeDetails, kuhi: KuhiCandidate): MatchResult {
  const scraperTitles = [
    scraperAnime.title,
    ...scraperAnime.alternativeTitles,
    scraperAnime.japaneseTitle || ''
  ]
    .filter(Boolean)
    .map(cleanTitle);

  const kuhiTitles = [kuhi.titleRomaji, kuhi.titleEnglish, kuhi.titleNative]
    .filter((t): t is string => Boolean(t))
    .map(cleanTitle);

  const exactTitleMatch = scraperTitles.some((st) => kuhiTitles.includes(st));

  if (!exactTitleMatch) {
    return {
      matched: false,
      confidence: 'none',
      reason: 'Nenhum título exato correspondente encontrado.'
    };
  }

  if (scraperAnime.releaseYear && kuhi.seasonYear && scraperAnime.releaseYear !== kuhi.seasonYear) {
    return {
      matched: false,
      confidence: 'ambiguous',
      reason: 'Título coincide, mas o ano de lançamento diverge.'
    };
  }

  if (scraperAnime.totalEpisodes && kuhi.episodes && scraperAnime.totalEpisodes !== kuhi.episodes) {
    return {
      matched: true,
      confidence: 'high',
      reason: 'Título e ano compatíveis, porém contagem de episódios difere (possível split cour).'
    };
  }

  return {
    matched: true,
    confidence: 'exact',
    reason: 'Correspondência exata de título e metadados.'
  };
}
