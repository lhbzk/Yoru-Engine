import { describe, it, expect } from 'vitest';
import { parseEpisodesListHtml } from '../src/providers/animefire/episodes';

describe('Lista de Episódios', () => {
  it('preserva numeração real e especiais sem inventar thumbnails', () => {
    const html = `
      <h1 class="quicksand400">Jujutsu Kaisen</h1>
      <a class="lEp" href="/animes/jujutsu-kaisen/0">Episódio 0 - Especial</a>
      <a class="lEp" href="/animes/jujutsu-kaisen/1">Episódio 1</a>
      <a class="lEp" href="/animes/jujutsu-kaisen/2">Episódio 2</a>
    `;

    const list = parseEpisodesListHtml(html, 'jujutsu-kaisen', 'https://animefire.one');
    expect(list.totalEpisodes).toBe(3);
    expect(list.episodes[0].number).toBe(0);
    expect(list.episodes[0].thumbnail).toBeNull();
    expect(list.episodes[1].number).toBe(1);
  });
});
