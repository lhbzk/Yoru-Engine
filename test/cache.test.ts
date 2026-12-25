
import {
  afterEach,
  describe,
  it,
  expect,
  vi
} from 'vitest';

import { withEdgeCache } from '../src/services/cache';

describe('Sistema de Cache', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  function setupCache() {
    const storage = new Map<string, Response>();

    const cache = {
      match: vi.fn(async (request: Request) => {
        return storage.get(request.url)?.clone();
      }),

      put: vi.fn(async (request: Request, response: Response) => {
        storage.set(request.url, response.clone());
      })
    };

    vi.stubGlobal('caches', {
      default: cache
    });

    return cache;
  }

  it('salva os dados e reutiliza o cache', async () => {
    setupCache();

    const fetcher = vi.fn(async () => ({
      results: ['Naruto', 'One Piece']
    }));

    const first = await withEdgeCache(
      'https://example.com/search?q=anime',
      60,
      false,
      fetcher
    );

    const second = await withEdgeCache(
      'https://example.com/search?q=anime',
      60,
      false,
      fetcher
    );

    expect(first.cacheStatus).toBe('MISS');
    expect(second.cacheStatus).toBe('HIT');

    expect(first.data).toEqual(second.data);
    expect(fetcher).toHaveBeenCalledTimes(1);
  });

  it('ignora o cache quando refresh está ativado', async () => {
    setupCache();

    const fetcher = vi.fn()
      .mockResolvedValueOnce({ version: 1 })
      .mockResolvedValueOnce({ version: 2 });

    await withEdgeCache(
      'https://example.com/anime',
      60,
      false,
      fetcher
    );

    const refreshed = await withEdgeCache(
      'https://example.com/anime',
      60,
      true,
      fetcher
    );

    expect(refreshed.cacheStatus).toBe('BYPASS');
    expect(refreshed.data).toEqual({ version: 2 });
    expect(fetcher).toHaveBeenCalledTimes(2);
  });

  it('não utiliza cache quando o TTL é inválido', async () => {
    setupCache();

    const fetcher = vi.fn(async () => ({ ok: true }));

    const result = await withEdgeCache(
      'https://example.com/test',
      0,
      false,
      fetcher
    );

    expect(result.cacheStatus).toBe('BYPASS');
    expect(fetcher).toHaveBeenCalledTimes(1);
  });

  it('evita consultas duplicadas simultâneas', async () => {
    const fetcher = vi.fn(async () => {
      await new Promise((resolve) => setTimeout(resolve, 20));
      return { ok: true };
    });

    const [first, second] = await Promise.all([
      withEdgeCache(
        'https://example.com/simultaneous',
        60,
        false,
        fetcher
      ),

      withEdgeCache(
        'https://example.com/simultaneous',
        60,
        false,
        fetcher
      )
    ]);

    expect(fetcher).toHaveBeenCalledTimes(1);
    expect(first.data).toEqual({ ok: true });
    expect(second.data).toEqual({ ok: true });
  });

  it('continua funcionando quando o cache apresenta erro', async () => {
    const cache = {
      match: vi.fn(async () => {
        throw new Error('Cache indisponível');
      }),

      put: vi.fn(async () => {
        throw new Error('Falha ao salvar');
      })
    };

    vi.stubGlobal('caches', {
      default: cache
    });

    const fetcher = vi.fn(async () => ({
      available: true
    }));

    const result = await withEdgeCache(
      'https://example.com/fallback',
      60,
      false,
      fetcher
    );

    expect(result.data).toEqual({ available: true });
    expect(result.cacheStatus).toBe('MISS');
    expect(fetcher).toHaveBeenCalledTimes(1);
  });
});
