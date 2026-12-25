import { Hono } from 'hono';
import { Env } from '../types';
import { idParamSchema, parseOrThrow } from '../utils/validation';
import { sendSuccess } from '../utils/errors';
import { fetchAuthorizedStream } from '../providers/animefire';

const streamRoute = new Hono<{ Bindings: Env }>();

streamRoute.get('/', async (c) => {
  const episodeId = parseOrThrow(idParamSchema, c.req.query('episodeId'));
  const data = await fetchAuthorizedStream(c.env.SOURCE_BASE_URL, episodeId);
  c.header('Cache-Control', 'no-store');
  return sendSuccess(c, data);
});

export default streamRoute;
