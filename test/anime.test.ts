import { describe, it, expect } from 'vitest';
import { parseAnimeDetailsHtml } from '../src/providers/animefire/anime';

describe('Informações do Anime', () => {
  it('extrai metadados sem inventar campos ausentes', () => {
    const html = `
      <h1 class="quicksand400">Frieren: Beyond Journey's End</h1>
      <div class="sub_animepage_img"><img src="/covers/frieren.jpg" /></div>
      <div class="divSinopse"><span>Uma maga elfa após derrotar o Rei Demônio.</span></div>
      <a class="spanGeneros">Fantasia</a>
      <a class="spanGeneros">Aventura</a>
      <div class="animeInfo">Ano: 2023</div>
      <a class="lEp" href="/animes/frieren/1">Episódio 1</a>
    `;

    const details = parseAnimeDetailsHtml(
      html,
      'frieren',
      'https://animefire.one/animes/frieren',
      'https://animefire.one'
    );

    expect(details.title).toBe("Frieren: Beyond Journey's End");
    expect(details.releaseYear).toBe(2023);
    expect(details.genres).toEqual(['Fantasia', 'Aventura']);
    expect(details.japaneseTitle).toBeNull();
    expect(details.season).toBeNull();
    expect(details.totalEpisodes).toBe(1);
  });
});
