import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { bodyLimit } from 'hono/body-limit';
import { Env } from './types';
import { ScraperError, sendError } from './utils/errors';
import searchRoute from './routes/search';
import animeRoute from './routes/anime';
import episodesRoute from './routes/episodes';
import episodeRoute from './routes/episode';
import streamRoute from './routes/stream';
import healthRoute from './routes/health';

const rateLimitMap = new Map<string, { count: number; resetAt: number }>();

export function createApp() {
  const app = new Hono<{ Bindings: Env }>();

  app.use('*', async (c, next) => {
    const allowed = c.env?.ALLOWED_ORIGINS || '*';
    const corsMiddleware = cors({
      origin: allowed === '*' ? '*' : allowed.split(',').map((o) => o.trim()),
      allowMethods: ['GET', 'OPTIONS'],
      allowHeaders: ['Content-Type', 'X-Admin-Key']
    });
    return corsMiddleware(c, next);
  });

  app.use('*', bodyLimit({ maxSize: 16 * 1024 }));

  app.use('*', async (c, next) => {
    const ip = c.req.header('CF-Connecting-IP') || 'local';
    const now = Date.now();
    const windowMs = 60_000;
    const maxReq = 90;

    const current = rateLimitMap.get(ip);
    if (!current || now > current.resetAt) {
      rateLimitMap.set(ip, { count: 1, resetAt: now + windowMs });
    } else {
      current.count += 1;
      if (current.count > maxReq) {
        return sendError(c, 'RATE_LIMITED', 'Limite de requisições excedido. Tente novamente em instantes.', 429);
      }
    }

    await next();
  });

  app.route('/', healthRoute);
  app.route('/search', searchRoute);
  app.route('/anime', animeRoute);
  app.route('/episodes', episodesRoute);
  app.route('/episode', episodeRoute);
  app.route('/stream', streamRoute);

  app.notFound((c) => {
    return sendError(c, 'INVALID_PARAMETER', 'Rota não encontrada.', 404);
  });

  app.onError((err, c) => {
    if (err instanceof ScraperError) {
      return sendError(c, err.code, err.message, err.status);
    }
    return sendError(c, 'INTERNAL_ERROR', 'Erro interno inesperado no servidor.', 500);
  });

  return app;
}
