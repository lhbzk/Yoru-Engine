
import { describe, it, expect } from 'vitest';
import {
  parseLanguagesFromText,
  getLanguagePriority
} from '../src/services/language';

describe('Identificação de Idiomas', () => {
  it('identifica PT-BR explicitamente', () => {
    const langs = parseLanguagesFromText('Naruto Dublado PT-BR');

    expect(langs[0].code).toBe('pt-BR');
    expect(langs[0].type).toBe('audio');
    expect(langs[0].verified).toBe(true);
  });

  it('reconhece Dublado como PT-BR somente no AnimeFire', () => {
    const animeFire = parseLanguagesFromText(
      'Naruto Dublado',
      'animefire'
    );

    const generic = parseLanguagesFromText('Naruto Dublado');

    expect(animeFire[0].code).toBe('pt-BR');
    expect(animeFire[0].verified).toBe(true);

    expect(generic[0].code).toBe('unknown');
    expect(generic[0].verified).toBe(false);
  });

  it('identifica inglês explicitamente', () => {
    const langs = parseLanguagesFromText('Attack on Titan English Dub');

    expect(langs[0].code).toBe('en');
    expect(langs[0].type).toBe('audio');
    expect(langs[0].verified).toBe(true);
  });

  it('não presume idioma de legenda apenas por Legendado', () => {
    const langs = parseLanguagesFromText(
      'Demon Slayer Japonês Legendado'
    );

    expect(
      langs.some(
        (language) =>
          language.code === 'unknown' &&
          language.type === 'subtitle' &&
          !language.verified
      )
    ).toBe(true);
  });

  it('identifica japonês e legenda PT-BR quando explícitos', () => {
    const langs = parseLanguagesFromText(
      'Demon Slayer Japonês Legendado PT-BR'
    );

    expect(
      langs.some(
        (language) =>
          language.code === 'ja' &&
          language.type === 'audio' &&
          language.verified
      )
    ).toBe(true);

    expect(
      langs.some(
        (language) =>
          language.code === 'pt-BR' &&
          language.type === 'subtitle' &&
          language.verified
      )
    ).toBe(true);
  });

  it('ordena idiomas corretamente para Android TV', () => {
    const ptBr = parseLanguagesFromText('Português Brasileiro');
    const en = parseLanguagesFromText('English');
    const ja = parseLanguagesFromText('Japanese');
    const unknown = parseLanguagesFromText('Dublado');

    expect(getLanguagePriority(ptBr)).toBe(1);
    expect(getLanguagePriority(en)).toBe(3);
    expect(getLanguagePriority(ja)).toBe(4);
    expect(getLanguagePriority(unknown)).toBe(5);
  });
});
