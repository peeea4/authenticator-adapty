import * as Localization from 'expo-localization';
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import type { AppLanguage } from '../../app/stores/settingsStore';
import { resources } from './resources';

export async function initI18n(language: AppLanguage) {
  if (i18n.isInitialized) {
    await i18n.changeLanguage(language);
    return i18n;
  }
  const fallback =
    Localization.getLocales()[0]?.languageCode === 'en' ? 'en' : 'ru';
  await i18n.use(initReactI18next).init({
    resources: {
      ru: resources.ru,
      en: resources.en,
    },
    lng: language,
    fallbackLng: fallback,
    interpolation: { escapeValue: false },
    compatibilityJSON: 'v4',
  });
  return i18n;
}

export { i18n };
