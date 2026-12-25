
import { Hono } from 'hono';
import { Env } from '../types';
import { parseOrThrow, searchQuerySchema } from '../utils/validation';
import { sendSuccess, sendError } from '../utils/errors';
import { createProviderRegistry } from '../providers/registry';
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

  const provider = createProviderRegistry(c.env).get('animefire');

  if (!provider) {
    return sendError(c, 'SOURCE_UNAVAILABLE', 'Nenhum provedor de busca está disponível.', 503);
  }

  const bypassCache = c.req.query('refresh') === 'true';
  const ttl = Number(c.env.CACHE_TTL_SEARCH || 1800);

  // Os filtros não alteram a resposta original do AnimeFire.
  // Assim, compartilham o mesmo cache para consulta e página.
  const cacheUrl = new URL(c.req.url);
  cacheUrl.search = '';
  cacheUrl.searchParams.set(
    'q',
    params.q.trim().toLocaleLowerCase('pt-BR').replace(/\s+/g, ' ')
  );
  cacheUrl.searchParams.set('page', String(params.page ?? 1));

  const { data: rawResults, cacheStatus } = await withEdgeCache(
    cacheUrl.toString(),
    ttl,
    bypassCache,
    () => provider.searchAnime(params.q, params.page ?? 1)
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
