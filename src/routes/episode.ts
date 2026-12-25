import { Hono } from 'hono';
import { Env } from '../types';
import { idParamSchema, parseOrThrow } from '../utils/validation';
import { sendSuccess } from '../utils/errors';
import { fetchAnimeFireEpisodeDetail } from '../providers/animefire';
import { withEdgeCache } from '../services/cache';

const episodeRoute = new Hono<{ Bindings: Env }>();

episodeRoute.get('/:id{.+}', async (c) => {
  const id = parseOrThrow(idParamSchema, c.req.param('id'));
  const bypassCache = c.req.query('refresh') === 'true';
  const ttl = Number(c.env.CACHE_TTL_EPISODE_DETAIL || 3600);

  const { data, cacheStatus } = await withEdgeCache(c.req.url, ttl, bypassCache, () =>
    fetchAnimeFireEpisodeDetail(c.env.SOURCE_BASE_URL, id)
  );

  c.header('X-Cache', cacheStatus);
  return sendSuccess(c, data);
});

export default episodeRoute;
