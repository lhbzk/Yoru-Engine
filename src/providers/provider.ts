
import type { AnimeProvider } from '../provider';

import { searchAnimeFire } from './search';
import { fetchAnimeFireDetails } from './anime';
import {
  fetchAnimeFireEpisodes,
  fetchAnimeFireEpisodeDetail
} from './episodes';
import { fetchAuthorizedStream } from './stream';

export function createAnimeFireProvider(
  baseUrl: string,
  allowedHosts = ''
): AnimeProvider {
  return {
    id: 'animefire',

    searchAnime(query, page) {
      return searchAnimeFire(baseUrl, query, page);
    },

    getAnimeDetails(id) {
      return fetchAnimeFireDetails(baseUrl, id);
    },

    getEpisodes(id) {
      return fetchAnimeFireEpisodes(baseUrl, id);
    },

    getEpisodeDetail(id) {
      return fetchAnimeFireEpisodeDetail(baseUrl, id);
    },

    getStream(episodeId) {
      return fetchAuthorizedStream(baseUrl, episodeId, allowedHosts);
    }
  };
}
