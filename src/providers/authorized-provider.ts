export type LanguageCode =
  | 'pt-BR'
  | 'pt'
  | 'en'
  | 'ja'
  | 'unknown';

export interface ProviderMetadata {
  id: string;
  name: string;
  priority: number;
  enabled: boolean;
}

export interface CatalogAnime {
  id: string;
  title: string;
  alternativeTitles: string[];
  synopsis: string | null;
  cover: string | null;
  banner: string | null;
  year: number | null;
  genres: string[];
  languages: LanguageCode[];
  officialUrl: string;
}

export interface CatalogEpisode {
  id: string;
  animeId: string;
  number: number;
  title: string | null;
  thumbnail: string | null;
  language: LanguageCode;
  officialUrl: string;
}

export interface CatalogSearchResult {
  providerId: string;
  results: CatalogAnime[];
}

export interface CatalogEpisodeResult {
  providerId: string;
  animeId: string;
  episodes: CatalogEpisode[];
}

export interface OfficialMediaOption {
  id: string;
  url: string;
  format: 'hls' | 'mp4' | 'dash';
  quality: string | null;
  language: LanguageCode;
  expiresAt: number | null;
}

export type ProviderErrorCode =
  | 'TIMEOUT'
  | 'UNAVAILABLE'
  | 'UNSUPPORTED'
  | 'INVALID_RESPONSE';

export interface ProviderError {
  code: ProviderErrorCode;
  message: string;
  providerId: string;
}

export interface AuthorizedProvider {
  readonly metadata: ProviderMetadata;

  search(
    query: string,
    signal?: AbortSignal
  ): Promise<CatalogSearchResult>;

  getEpisodes(
    animeId: string,
    signal?: AbortSignal
  ): Promise<CatalogEpisodeResult>;

  getOfficialMediaOptions?(
    episodeId: string,
    signal?: AbortSignal
  ): Promise<OfficialMediaOption[]>;
}
