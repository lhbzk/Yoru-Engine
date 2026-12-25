
import { Hono } from 'hono';
import { Env } from '../types';
import { idParamSchema, parseOrThrow } from '../utils/validation';
import { sendSuccess, sendError } from '../utils/errors';
import { createProviderRegistry } from '../providers/registry';
import { withEdgeCache } from '../services/cache';

const animeRoute = new Hono<{ Bindings: Env }>();

animeRoute.get('/:id', async (c) => {
  const id = parseOrThrow(idParamSchema, c.req.param('id'));
  const provider = createProviderRegistry(c.env).get('animefire');

  if (!provider) {
    return sendError(c, 'SOURCE_UNAVAILABLE', 'Provedor de detalhes indisponível.', 503);
  }

  const bypassCache = c.req.query('refresh') === 'true';
  const ttl = Number(c.env.CACHE_TTL_ANIME || 3600);

  const { data, cacheStatus } = await withEdgeCache(c.req.url, ttl, bypassCache, () =>
    provider.getAnimeDetails(id)
  );

  c.header('X-Cache', cacheStatus);
  return sendSuccess(c, data);
});

export default animeRoute;
