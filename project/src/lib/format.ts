import type { LanguageCode } from '@/data/translations';

export const localeFor = (language: LanguageCode) => (language === 'uk' ? 'uk-UA' : language);

export function formatDisplayDate(date: string, language: LanguageCode): string {
  const parsed = new Date(`${date}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return date;
  try {
    return parsed.toLocaleDateString(localeFor(language), { day: 'numeric', month: 'short', year: 'numeric' });
  } catch {
    return date;
  }
}

export function formatNumber(value: number, language: LanguageCode, maxFractionDigits = 2): string {
  try {
    return value.toLocaleString(localeFor(language), { maximumFractionDigits: maxFractionDigits });
  } catch {
    return String(value);
  }
}
