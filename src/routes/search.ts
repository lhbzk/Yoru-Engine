import { Hono } from 'hono';
import { Env } from '../types';
import { parseOrThrow, searchQuerySchema } from '../utils/validation';
import { sendSuccess } from '../utils/errors';
import { searchAnimeFire } from '../providers/animefire';
import { withEdgeCache } from '../services/cache';
import { getLanguagePriority } from '../services/language';

const searchRoute = new Hono<{ Bindings: Env }>();

searchRoute.get('/', async (c) => {
  const params = parseOrThrow(searchQuerySchema, {
    q: c.req.query('q'),
    page: c.req.query('page'),
    language: c.req.query('language'),
    dub: c.req.query('dub'),
    sub: c.req.query('sub')
  });

  const bypassCache = c.req.query('refresh') === 'true';
  const ttl = Number(c.env.CACHE_TTL_SEARCH || 1800);

  const { data: rawResults, cacheStatus } = await withEdgeCache(
    c.req.url,
    ttl,
    bypassCache,
    () => searchAnimeFire(c.env.SOURCE_BASE_URL, params.q, params.page)
  );

  let filtered = rawResults;

  if (params.dub === 'true') {
    filtered = filtered.filter((item) => item.languages.some((l) => l.type === 'audio'));
  }

  if (params.sub === 'true') {
    filtered = filtered.filter((item) => item.languages.some((l) => l.type === 'subtitle'));
  }

  if (params.language) {
    filtered = filtered.filter((item) =>
      item.languages.some((l) => l.code === params.language && l.verified)
    );
  }

  const ordered = [...filtered].sort(
    (a, b) => getLanguagePriority(a.languages) - getLanguagePriority(b.languages)
  );

  c.header('X-Cache', cacheStatus);
  return sendSuccess(c, {
    query: params.q,
    page: params.page,
    count: ordered.length,
    results: ordered
  });
});

export default searchRoute;
