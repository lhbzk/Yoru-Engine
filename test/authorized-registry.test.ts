
import { describe, it, expect } from 'vitest';

import {
  AuthorizedProviderRegistry
} from '../src/providers/authorized-registry';

import type {
  AuthorizedProvider
} from '../src/providers/authorized-provider';

function createProvider(
  id: string,
  priority: number,
  enabled = true
): AuthorizedProvider {
  return {
    metadata: {
      id,
      name: id,
      priority,
      enabled
    },

    async search() {
      return {
        providerId: id,
        results: []
      };
    },

    async getEpisodes(animeId) {
      return {
        providerId: id,
        animeId,
        episodes: []
      };
    }
  };
}

describe('AuthorizedProviderRegistry', () => {
  it('ordena os provedores por prioridade', () => {
    const registry = new AuthorizedProviderRegistry([
      createProvider('segundo', 2),
      createProvider('primeiro', 1)
    ]);

    expect(
      registry.getAll().map(provider => provider.metadata.id)
    ).toEqual(['primeiro', 'segundo']);
  });

  it('não retorna provedores desativados', () => {
    const registry = new AuthorizedProviderRegistry([
      createProvider('ativo', 1),
      createProvider('inativo', 2, false)
    ]);

    expect(registry.getAll()).toHaveLength(1);
    expect(registry.has('inativo')).toBe(false);
  });

  it('impede identificadores duplicados', () => {
    const provider = createProvider('teste', 1);

    expect(() => {
      new AuthorizedProviderRegistry([
        provider,
        provider
      ]);
    }).toThrow('ID de provedor inválido ou duplicado: teste');
  });

  it('retorna os metadados dos provedores ativos', () => {
    const registry = new AuthorizedProviderRegistry([
      createProvider('teste', 1)
    ]);

    expect(registry.getMetadata()).toHaveLength(1);
    expect(registry.getMetadata()[0].id).toBe('teste');
  });
});
