
import type { AnimeProvider } from './provider';
import type { Env } from '../types';

import { createAnimeFireProvider } from './animefire/provider';

export class ProviderRegistry {
  private readonly providers = new Map<string, AnimeProvider>();

  constructor(providers: AnimeProvider[]) {
    for (const provider of providers) {
      if (this.providers.has(provider.id)) {
        throw new Error(`Provedor duplicado: ${provider.id}`);
      }

      this.providers.set(provider.id, provider);
    }
  }

  get(id: string): AnimeProvider | undefined {
    return this.providers.get(id);
  }

  getAll(): AnimeProvider[] {
    return [...this.providers.values()];
  }

  has(id: string): boolean {
    return this.providers.has(id);
  }
}

export function createProviderRegistry(
  env: Pick<Env, 'SOURCE_BASE_URL' | 'ALLOWED_STREAM_HOSTS'>
): ProviderRegistry {
  return new ProviderRegistry([
    createAnimeFireProvider(
      env.SOURCE_BASE_URL,
      env.ALLOWED_STREAM_HOSTS
    )
  ]);
}
