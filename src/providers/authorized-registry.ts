import type {
  AuthorizedProvider,
  ProviderMetadata
} from './authorized-provider';

export class AuthorizedProviderRegistry {
  private readonly providers: AuthorizedProvider[];

  constructor(providers: AuthorizedProvider[]) {
    const ids = new Set<string>();

    for (const provider of providers) {
      const id = provider.metadata.id;

      if (!id || ids.has(id)) {
        throw new Error(`ID de provedor inválido ou duplicado: ${id}`);
      }

      ids.add(id);
    }

    this.providers = [...providers].sort(
      (a, b) =>
        a.metadata.priority - b.metadata.priority
    );
  }

  getAll(): AuthorizedProvider[] {
    return this.providers.filter(
      provider => provider.metadata.enabled
    );
  }

  get(id: string): AuthorizedProvider | undefined {
    return this.getAll().find(
      provider => provider.metadata.id === id
    );
  }

  getMetadata(): ProviderMetadata[] {
    return this.getAll().map(
      provider => ({ ...provider.metadata })
    );
  }

  has(id: string): boolean {
    return this.get(id) !== undefined;
  }
}
