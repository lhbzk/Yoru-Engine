
import { Hono } from 'hono';
import { Env } from '../types';
import { idParamSchema, parseOrThrow } from '../utils/validation';
import { sendSuccess, sendError } from '../utils/errors';
import { createProviderRegistry } from '../providers/registry';

const streamRoute = new Hono<{ Bindings: Env }>();

streamRoute.get('/', async (c) => {
  const episodeId = parseOrThrow(
    idParamSchema,
    c.req.query('episodeId')
  );

  const provider = createProviderRegistry(c.env).get('animefire');

  if (!provider) {
    return sendError(
      c,
      'SOURCE_UNAVAILABLE',
      'Provedor de reprodução indisponível.',
      503
    );
  }

  const data = await provider.getStream(episodeId);

  c.header('Cache-Control', 'no-store');

  return sendSuccess(c, data);
});

export default streamRoute;
