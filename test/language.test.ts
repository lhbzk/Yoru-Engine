import { describe, it, expect } from 'vitest';
import { parseLanguagesFromText, getLanguagePriority } from '../src/services/language';

describe('Identificação de Idiomas', () => {
  it('identifica PT-BR explicitamente', () => {
    const langs = parseLanguagesFromText('Naruto Shippuden Dublado PT-BR');
    expect(langs[0]).toEqual({
      code: 'pt-BR',
      name: 'Português brasileiro',
      type: 'audio',
      verified: true
    });
  });

  it('não presume PT-BR apenas com a palavra Dublado', () => {
    const langs = parseLanguagesFromText('Naruto Shippuden Dublado');
    expect(langs[0].code).toBe('unknown');
    expect(langs[0].type).toBe('audio');
    expect(langs[0].verified).toBe(false);
  });

  it('identifica inglês e japonês explicitamente', () => {
    const enLangs = parseLanguagesFromText('Attack on Titan English Dub');
    expect(enLangs[0].code).toBe('en');
    expect(enLangs[0].verified).toBe(true);

    const jaLangs = parseLanguagesFromText('Demon Slayer Japonês Legendado PT-BR');
    expect(jaLangs.some((l) => l.code === 'ja' && l.type === 'audio')).toBe(true);
    expect(jaLangs.some((l) => l.code === 'pt-BR' && l.type === 'subtitle')).toBe(true);
  });

  it('ordena prioridade corretamente para Android TV', () => {
    const ptBr = parseLanguagesFromText('Áudio Português Brasileiro');
    const en = parseLanguagesFromText('English');
    const unknown = parseLanguagesFromText('Dublado');

    expect(getLanguagePriority(ptBr)).toBeLessThan(getLanguagePriority(en));
    expect(getLanguagePriority(en)).toBeLessThan(getLanguagePriority(unknown));
  });
});
