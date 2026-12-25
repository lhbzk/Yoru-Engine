
import { describe, it, expect } from 'vitest';
import {
  buildSafeSourceUrl,
  isAllowedStreamUrl
} from '../src/utils/urls';

describe('isAllowedStreamUrl', () => {
  const baseUrl = 'https://animefire.one';

  it('aceita domínios HTTPS diferentes', () => {
    expect(
      isAllowedStreamUrl(
        'https://video.example.com/stream.m3u8',
        baseUrl
      )
    ).toBe(true);
  });

  it('aceita caminhos e parâmetros de consulta', () => {
    expect(
      isAllowedStreamUrl(
        'https://cdn.example.com/video/123?token=abc123',
        baseUrl
      )
    ).toBe(true);
  });

  it('rejeita HTTP', () => {
    expect(
      isAllowedStreamUrl(
        'http://video.example.com/stream',
        baseUrl
      )
    ).toBe(false);
  });

  it('rejeita credenciais na URL', () => {
    expect(
      isAllowedStreamUrl(
        'https://user:password@video.example.com/stream',
        baseUrl
      )
    ).toBe(false);
  });

  it('rejeita localhost e domínios internos', () => {
    for (const url of [
      'https://localhost/stream',
      'https://test.localhost/stream',
      'https://server.local/stream',
      'https://server.internal/stream'
    ]) {
      expect(isAllowedStreamUrl(url, baseUrl)).toBe(false);
    }
  });

  it('rejeita endereços IP literais', () => {
    for (const url of [
      'https://127.0.0.1/stream',
      'https://192.168.1.1/stream',
      'https://[::1]/stream'
    ]) {
      expect(isAllowedStreamUrl(url, baseUrl)).toBe(false);
    }
  });

  it('rejeita URLs inválidas', () => {
    expect(
      isAllowedStreamUrl('isso não é uma URL', baseUrl)
    ).toBe(false);
  });

  it('rejeita uma fonte base que não usa HTTPS', () => {
    expect(
      isAllowedStreamUrl(
        'https://video.example.com/stream',
        'http://animefire.one'
      )
    ).toBe(false);
  });
});

describe('buildSafeSourceUrl', () => {
  it('monta URLs dentro do domínio da fonte', () => {
    expect(
      buildSafeSourceUrl(
        'https://animefire.one',
        '/animes/episodio-1'
      )
    ).toBe('https://animefire.one/animes/episodio-1');
  });

  it('rejeita uma fonte base sem HTTPS', () => {
    expect(() =>
      buildSafeSourceUrl(
        'http://animefire.one',
        '/animes/episodio-1'
      )
    ).toThrow();
  });
});
