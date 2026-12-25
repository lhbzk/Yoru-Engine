import { Hono } from 'hono';
import { Env } from '../types';
import { sendError } from '../utils/errors';

const healthRoute = new Hono<{ Bindings: Env }>();

healthRoute.get('/health', (c) => {
  return c.json({
    success: true,
    service: 'yoru-scraper',
    status: 'online',
    provider: 'animefire',
    timestamp: new Date().toISOString()
  });
});

healthRoute.get('/admin/diagnostics', async (c) => {
  const adminKey = c.env.ADMIN_DIAGNOSTIC_KEY;
  const providedKey = c.req.header('X-Admin-Key');

  if (!adminKey || providedKey !== adminKey) {
    return sendError(c, 'INVALID_PARAMETER', 'Acesso não autorizado ao diagnóstico.', 401);
  }

  const start = Date.now();
  let sourceReachable = false;
  let statusCode = 0;

  try {
    const res = await fetch(c.env.SOURCE_BASE_URL, { method: 'HEAD' });
    sourceReachable = res.ok || res.status < 500;
    statusCode = res.status;
  } catch {
    sourceReachable = false;
  }

  return c.json({
    success: true,
    data: {
      provider: 'animefire',
      sourceBaseUrl: c.env.SOURCE_BASE_URL,
      sourceReachable,
      sourceHttpStatus: statusCode,
      latencyMs: Date.now() - start,
      cacheAvailable: typeof (caches as unknown as { default?: unknown }).default !== 'undefined',
      timestamp: new Date().toISOString()
    },
    error: null
  });
});

export default healthRoute;
