import type {
  AuthorizedProvider,
  CatalogAnime,
  CatalogEpisode,
  CatalogSearchResult,
  CatalogEpisodeResult
} from '../providers/authorized-provider';

export interface CatalogSearchResponse {
  results: CatalogAnime[];
  providers: string[];
  failedProviders: string[];
}

export interface CatalogEpisodesResponse {
  episodes: CatalogEpisode[];
  providers: string[];
  failedProviders: string[];
}

function normalizeTitle(title: string): string {
  return title
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
}

export class AuthorizedCatalogService {
  constructor(
    private readonly providers: AuthorizedProvider[]
  ) {}

  async search(
    query: string,
    signal?: AbortSignal
  ): Promise<CatalogSearchResponse> {
    const active = this.providers.filter(
      provider => provider.metadata.enabled
    );

    const responses = await Promise.allSettled(
      active.map(provider => provider.search(query, signal))
    );

    const results: CatalogAnime[] = [];
    const providers: string[] = [];
    const failedProviders: string[] = [];
    const seen = new Set<string>();

    responses.forEach((response, index) => {
      const provider = active[index];

      if (response.status === 'rejected') {
        failedProviders.push(provider.metadata.id);
        return;
      }

      providers.push(provider.metadata.id);

      for (const anime of response.value.results) {
        const key = normalizeTitle(anime.title);

        if (!key || seen.has(key)) continue;

        seen.add(key);
        results.push(anime);
      }
    });

    return {
      results,
      providers,
      failedProviders
    };
  }

  async getEpisodes(
    animeId: string,
    signal?: AbortSignal
  ): Promise<CatalogEpisodesResponse> {
    const active = this.providers.filter(
      provider => provider.metadata.enabled
    );

    const available = active.filter(
      provider => provider.getEpisodes
    );

    const responses = await Promise.allSettled(
      available.map(provider =>
        provider.getEpisodes(animeId, signal)
      )
    );

    const episodes: CatalogEpisode[] = [];
    const providers: string[] = [];
    const failedProviders: string[] = [];
    const seen = new Set<string>();

    responses.forEach((response, index) => {
      const provider = available[index];

      if (response.status === 'rejected') {
        failedProviders.push(provider.metadata.id);
        return;
      }

      providers.push(provider.metadata.id);

      for (const episode of response.value.episodes) {
        const key = `${episode.number}:${episode.language}`;

        if (seen.has(key)) continue;

        seen.add(key);
        episodes.push(episode);
      }
    });

    episodes.sort((a, b) => a.number - b.number);

    return {
      episodes,
      providers,
      failedProviders
    };
  }
}
