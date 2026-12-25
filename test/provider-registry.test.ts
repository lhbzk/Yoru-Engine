
import { describe, it, expect } from 'vitest';
import type { AnimeProvider } from '../src/providers/provider';
import {
  ProviderRegistry,
  createProviderRegistry
} from '../src/providers/registry';

describe('ProviderRegistry', () => {
  it('registra o AnimeFire corretamente', () => {
    const registry = createProviderRegistry({
      SOURCE_BASE_URL: 'https://animefire.one'
    });

    expect(registry.has('animefire')).toBe(true);
    expect(registry.get('animefire')?.id).toBe('animefire');
  });

  it('retorna todos os provedores registrados', () => {
    const registry = createProviderRegistry({
      SOURCE_BASE_URL: 'https://animefire.one'
    });

    expect(registry.getAll()).toHaveLength(1);
  });

  it('retorna undefined para provedores inexistentes', () => {
    const registry = createProviderRegistry({
      SOURCE_BASE_URL: 'https://animefire.one'
    });

    expect(registry.get('inexistente')).toBeUndefined();
  });

  it('impede o registro de provedores duplicados', () => {
    const provider = {
      id: 'teste'
    } as AnimeProvider;

    expect(() => {
      new ProviderRegistry([provider, provider]);
    }).toThrow('Provedor duplicado: teste');
  });
});
