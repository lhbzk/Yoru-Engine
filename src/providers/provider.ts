
import type {
  SearchResultItem,
  AnimeDetails,
  EpisodesListResponse,
  EpisodeDetailResponse,
  StreamResponse
} from '../types';

export interface AnimeProvider {
  readonly id: string;

  searchAnime(
    query: string,
    page: number
  ): Promise<SearchResultItem[]>;

  getAnimeDetails(
    id: string
  ): Promise<AnimeDetails>;

  getEpisodes(
    id: string
  ): Promise<EpisodesListResponse>;

  getEpisodeDetail(
    id: string
  ): Promise<EpisodeDetailResponse>;

  getStream(
    episodeId: string
  ): Promise<StreamResponse>;
}
