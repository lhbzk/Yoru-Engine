
export type LanguageCode = 'pt-BR' | 'pt' | 'en' | 'ja' | 'unknown';

export interface LanguageAvailability {
  code: LanguageCode;
  name: string;
  type: 'audio' | 'subtitle';
  verified: boolean;
}

export interface SearchResultItem {
  id: string;
  title: string;
  alternativeTitles: string[];
  image: string | null;
  sourceUrl: string;
  languages: LanguageAvailability[];
}

export interface AnimeDetails {
  id: string;
  title: string;
  alternativeTitles: string[];
  japaneseTitle: string | null;
  coverImage: string | null;
  synopsis: string | null;
  genres: string[];
  releaseYear: number | null;
  season: string | null;
  totalEpisodes: number | null;
  status: string | null;
  languages: LanguageAvailability[];
  sourceUrl: string;
}

export interface EpisodeItem {
  number: number | string;
  title: string | null;
  episodeId: string;
  languages: LanguageAvailability[];
  thumbnail: string | null;
  sourceUrl: string;
}

export interface EpisodesListResponse {
  animeId: string;
  title: string;
  totalEpisodes: number;
  episodes: EpisodeItem[];
}

export interface EpisodeDetailResponse {
  episodeId: string;
  animeId: string;
  number: number | string;
  title: string | null;
  languages: LanguageAvailability[];
  thumbnail: string | null;
  sourceUrl: string;
}

export interface VideoSource {
  url: string;
  quality: string;
  type: 'mp4' | 'hls' | 'embed';
  language?: LanguageCode;
  headers?: Record<string, string>;
}

export interface StreamResponse {
  type: 'direct' | 'embed';
  sources: VideoSource[];
}

export type ErrorCode =
  | 'INVALID_PARAMETER'
  | 'ANIME_NOT_FOUND'
  | 'EPISODE_NOT_FOUND'
  | 'SOURCE_UNAVAILABLE'
  | 'HTML_STRUCTURE_CHANGED'
  | 'LANGUAGE_UNIDENTIFIED'
  | 'STREAM_UNAVAILABLE'
  | 'RATE_LIMITED'
  | 'INTERNAL_ERROR';

export interface ApiResponse<T> {
  success: boolean;
  data: T | null;
  error: {
    code: ErrorCode;
    message: string;
  } | null;
}

export interface Env {
  SOURCE_BASE_URL: string;
  ALLOWED_ORIGINS: string;
  ALLOWED_STREAM_HOSTS?: string;
  ADMIN_DIAGNOSTIC_KEY?: string;
  CACHE_TTL_SEARCH: string;
  CACHE_TTL_ANIME: string;
  CACHE_TTL_EPISODES: string;
  CACHE_TTL_EPISODE_DETAIL: string;
  CACHE_TTL_LANGUAGE: string;
}
