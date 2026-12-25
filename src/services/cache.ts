const inFlightRequests = new Map<string, Promise<unknown>>();

export async function withEdgeCache<T>(
  requestUrl: string,
  ttlSeconds: number,
  bypassCache: boolean,
  fetcher: () => Promise<T>
): Promise<{ data: T; cacheStatus: 'HIT' | 'MISS' | 'BYPASS' }> {
  if (ttlSeconds <= 0 || bypassCache) {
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
      // Falha silenciosa no cache segue para busca direta
    }
  }

  if (inFlightRequests.has(requestUrl)) {
    const sharedData = (await inFlightRequests.get(requestUrl)) as T;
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
            'Cache-Control': `public, max-age=${ttlSeconds}`
          }
        });
        await cache.put(cacheKey, response);
      } catch {
        // Ignora erro ao salvar no cache
      }
    }

    return { data, cacheStatus: 'MISS' };
  } finally {
    inFlightRequests.delete(requestUrl);
  }
}
