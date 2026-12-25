
import { describe, it, expect } from 'vitest';
import { parseSearchHtml } from '../src/providers/animefire/search';
import { normalizeSearchSlug } from '../src/services/normalization';

describe('Sistema de Pesquisa', () => {
  it('normaliza acentos e espaços', () => {
    expect(
      normalizeSearchSlug('  Boku no Hero: Academia!  ')
    ).toBe('boku-no-hero-academia');

    expect(normalizeSearchSlug('Pokémon')).toBe('pokemon');
  });

  it('extrai itens e evita duplicados do HTML', () => {
    const html = `
      <article class="cardUltimosEps">
        <a href="/animes/naruto-dublado" title="Naruto Dublado">
          <img data-src="https://animefire.one/img/naruto.jpg" />
          <h3 class="animeTitle">Naruto Dublado</h3>
        </a>
      </article>

      <article class="cardUltimosEps">
        <a href="/animes/naruto-dublado" title="Naruto Dublado">
          <h3 class="animeTitle">Naruto Dublado</h3>
        </a>
      </article>
    `;

    const results = parseSearchHtml(html, 'https://animefire.one');

    expect(results).toHaveLength(1);
    expect(results[0].id).toBe('naruto-dublado');
    expect(results[0].languages[0].code).toBe('pt-BR');
    expect(results[0].languages[0].verified).toBe(true);
  });

  it('mantém resultados sem indicação de idioma como desconhecidos', () => {
    const html = `
      <article class="cardUltimosEps">
        <a href="/animes/one-piece" title="One Piece">
          <h3 class="animeTitle">One Piece</h3>
        </a>
      </article>
    `;

    const results = parseSearchHtml(html, 'https://animefire.one');

    expect(results).toHaveLength(1);
    expect(results[0].languages[0].code).toBe('unknown');
    expect(results[0].languages[0].verified).toBe(false);
  });
});
