
const inFlightRequests = new Map<string, Promise<unknown>>();

export async function withEdgeCache<T>(
  requestUrl: string,
  ttlSeconds: number,
  bypassCache: boolean,
  fetcher: () => Promise<T>
): Promise<{ data: T; cacheStatus: 'HIT' | 'MISS' | 'BYPASS' }> {
  if (!Number.isFinite(ttlSeconds) || ttlSeconds <= 0 || bypassCache) {
    const data = await fetcher();
    return { data, cacheStatus: 'BYPASS' };
  }

  const cache =
    typeof caches !== 'undefined'
      ? (caches as unknown as { default?: Cache }).default
      : undefined;

  const cacheKey = new Request(requestUrl, { method: 'GET' });

  if (cache) {
    try {
      const cached = await cache.match(cacheKey);

      if (cached) {
        const data = (await cached.json()) as T;
        return { data, cacheStatus: 'HIT' };
      }
    } catch {
      // Se o cache falhar, continua com a consulta ao provedor.
    }
  }

  const existingRequest = inFlightRequests.get(requestUrl);

  if (existingRequest) {
    const sharedData = (await existingRequest) as T;
    return { data: sharedData, cacheStatus: 'HIT' };
  }

  const fetchPromise = fetcher();
  inFlightRequests.set(requestUrl, fetchPromise);

  try {
    const data = await fetchPromise;

    if (cache && data !== null && data !== undefined) {
      try {
        const response = new Response(JSON.stringify(data), {
          headers: {
            'Content-Type': 'application/json',
            'Cache-Control': `public, max-age=${Math.floor(ttlSeconds)}`
          }
        });

        await cache.put(cacheKey, response);
      } catch {
        // Falha ao salvar no cache não impede a resposta.
      }
    }

    return { data, cacheStatus: 'MISS' };
  } finally {
    if (inFlightRequests.get(requestUrl) === fetchPromise) {
      inFlightRequests.delete(requestUrl);
    }
  }
}
