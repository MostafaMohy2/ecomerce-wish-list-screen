import { I18nManager } from 'react-native';
import ar from '../../../assets/translations/ar.json';
import en from '../../../assets/translations/en.json';

export type TranslationBundle = typeof en;

export function getTranslations(): TranslationBundle {
  return I18nManager.isRTL ? ar : en;
}

export function formatTemplate(
  template: string,
  params: Record<string, string | number>,
): string {
  return Object.entries(params).reduce(
    (result, [key, value]) => result.replace(`{{${key}}}`, String(value)),
    template,
  );
}
