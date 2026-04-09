import React, { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { I18nextProvider } from 'react-i18next';

import { initI18n, i18n } from '../../shared/i18n/i18n';
import { useAppTheme } from './ThemeProvider';
import { useSettingsStore } from '../stores/settingsStore';

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const language = useSettingsStore((s) => s.language);
  const [ready, setReady] = useState(i18n.isInitialized);
  const { colors } = useAppTheme();

  useEffect(() => {
    let cancelled = false;
    (async () => {
      await initI18n(language);
      if (!cancelled) setReady(true);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (i18n.isInitialized) {
      void i18n.changeLanguage(language);
    }
  }, [language]);

  if (!ready) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
          backgroundColor: colors.bg,
        }}
      >
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return <I18nextProvider i18n={i18n}>{children}</I18nextProvider>;
}
