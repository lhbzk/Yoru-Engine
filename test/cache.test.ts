import { describe, it, expect, vi } from 'vitest';
import { withEdgeCache } from '../src/services/cache';

describe('Sistema de Cache', () => {
  it('evita consultas duplicadas simultâneas (in-flight deduplication)', async () => {
    let calls = 0;
    const fetcher = vi.fn(async () => {
      calls += 1;
      await new Promise((r) => setTimeout(r, 20));
      return { ok: true };
    });

    const [r1, r2] = await Promise.all([
      withEdgeCache('https://example.com/test', 60, false, fetcher),
      withEdgeCache('https://example.com/test', 60, false, fetcher)
    ]);

    expect(calls).toBe(1);
    expect(r1.data).toEqual({ ok: true });
    expect(r2.data).toEqual({ ok: true });
  });
});
