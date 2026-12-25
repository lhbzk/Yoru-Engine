import { Hono } from 'hono';
import { Env } from '../types';
import { idParamSchema, parseOrThrow } from '../utils/validation';
import { sendSuccess } from '../utils/errors';
import { fetchAnimeFireEpisodes } from '../providers/animefire';
import { withEdgeCache } from '../services/cache';

const episodesRoute = new Hono<{ Bindings: Env }>();

episodesRoute.get('/:id', async (c) => {
  const id = parseOrThrow(idParamSchema, c.req.param('id'));
  const bypassCache = c.req.query('refresh') === 'true';
  const ttl = Number(c.env.CACHE_TTL_EPISODES || 7200);

  const { data, cacheStatus } = await withEdgeCache(c.req.url, ttl, bypassCache, () =>
    fetchAnimeFireEpisodes(c.env.SOURCE_BASE_URL, id)
  );

  c.header('X-Cache', cacheStatus);
  return sendSuccess(c, data);
});

export default episodesRoute;
