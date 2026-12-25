import { LanguageAvailability, LanguageCode } from '../types';

const LANGUAGE_NAMES: Record<LanguageCode, string> = {
  'pt-BR': 'Português brasileiro',
  pt: 'Português',
  en: 'Inglês',
  ja: 'Japonês',
  unknown: 'Idioma não identificado'
};

export function parseLanguagesFromText(rawText: string): LanguageAvailability[] {
  const text = rawText.toLowerCase();
  const detected: LanguageAvailability[] = [];

  const hasExplicitPtBr =
    text.includes('pt-br') ||
    text.includes('português brasileiro') ||
    text.includes('portugues brasileiro');
  const hasExplicitPt =
    !hasExplicitPtBr && (text.includes('português') || text.includes('portugues'));
  const hasExplicitEn =
    text.includes('inglês') || text.includes('ingles') || text.includes('english');
  const hasExplicitJa =
    text.includes('japonês') || text.includes('japones') || text.includes('japanese');

  const isDub = text.includes('dublado') || /\bdub\b/.test(text);
  const isSub = text.includes('legendado') || /\bsub\b/.test(text);

  if (isDub) {
    const code: LanguageCode = hasExplicitPtBr
      ? 'pt-BR'
      : hasExplicitPt
        ? 'pt'
        : hasExplicitEn
          ? 'en'
          : 'unknown';

    detected.push({
      code,
      name: LANGUAGE_NAMES[code],
      type: 'audio',
      verified: code !== 'unknown'
    });
  }

  if (isSub) {
    const subCode: LanguageCode = hasExplicitPtBr
      ? 'pt-BR'
      : hasExplicitPt
        ? 'pt'
        : hasExplicitEn
          ? 'en'
          : 'unknown';

    detected.push({
      code: subCode,
      name: LANGUAGE_NAMES[subCode],
      type: 'subtitle',
      verified: subCode !== 'unknown'
    });

    if (hasExplicitJa) {
      detected.push({
        code: 'ja',
        name: LANGUAGE_NAMES['ja'],
        type: 'audio',
        verified: true
      });
    }
  }

  if (!isDub && !isSub) {
    if (hasExplicitPtBr) {
      detected.push({ code: 'pt-BR', name: LANGUAGE_NAMES['pt-BR'], type: 'audio', verified: true });
    } else if (hasExplicitPt) {
      detected.push({ code: 'pt', name: LANGUAGE_NAMES['pt'], type: 'audio', verified: true });
    } else if (hasExplicitEn) {
      detected.push({ code: 'en', name: LANGUAGE_NAMES['en'], type: 'audio', verified: true });
    } else if (hasExplicitJa) {
      detected.push({ code: 'ja', name: LANGUAGE_NAMES['ja'], type: 'audio', verified: true });
    }
  }

  if (detected.length === 0) {
    detected.push({
      code: 'unknown',
      name: LANGUAGE_NAMES['unknown'],
      type: 'audio',
      verified: false
    });
  }

  return detected;
}

export function getLanguagePriority(languages: LanguageAvailability[]): number {
  const verifiedCodes = new Set(languages.filter((l) => l.verified).map((l) => l.code));
  if (verifiedCodes.has('pt-BR')) return 1;
  if (verifiedCodes.has('pt')) return 2;
  if (verifiedCodes.has('en')) return 3;
  if (verifiedCodes.has('ja')) return 4;
  return 5;
}
