import { NavigationContainer, DarkTheme, DefaultTheme } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useMemo } from 'react';
import { InteractionManager } from 'react-native';
import { adapty } from 'react-native-adapty';
import Toast, { BaseToast, ErrorToast } from 'react-native-toast-message';

import { ADAPTY_SDK_KEY, USE_MOCK_PREMIUM } from '../shared/config/adaptyConstants';
import { AppLockGate } from '../widgets/app-lock/AppLockGate';
import { RootNavigator } from './navigation/RootNavigator';
import { AppProviders } from './providers/AppProviders';
import { useAppTheme } from './providers/ThemeProvider';
import { initSentry, wrapWithSentry } from './sentry';
import { useAccountsStore } from './stores/accountsStore';
import { usePremiumStore } from './stores/premiumStore';
import { subscriptionService } from '../shared/lib/adapty/subscriptionService';

function ThemedNavigation() {
  const { colors, resolved } = useAppTheme();
  const base = resolved === 'dark' ? DarkTheme : DefaultTheme;
  const theme = useMemo(
    () => ({
      ...base,
      colors: {
        ...base.colors,
        primary: colors.primary,
        background: colors.bg,
        card: colors.surface,
        text: colors.text,
        border: colors.border,
        notification: colors.danger,
      },
    }),
    [base, colors, resolved]
  );

  const refreshAccounts = useAccountsStore((s) => s.refresh);
  const refreshPremium = usePremiumStore((s) => s.refresh);

  useEffect(() => {
    const handle = InteractionManager.runAfterInteractions(() => {
      void (async () => {
        await subscriptionService.activate();
        await refreshPremium();
        await refreshAccounts();
      })();
    });
    return () => handle.cancel();
  }, [refreshAccounts, refreshPremium]);

  useEffect(() => {
    if (!ADAPTY_SDK_KEY || USE_MOCK_PREMIUM) return;
    const sub = adapty.addEventListener('onLatestProfileLoad', () => {
      void usePremiumStore.getState().refresh();
    });
    return () => sub.remove();
  }, []);

  const toastConfig = useMemo(
    () => ({
      success: (props: object) => (
        <BaseToast
          {...props}
          style={{ borderLeftColor: colors.success }}
          text1Style={{ fontSize: 15, fontWeight: '600' }}
        />
      ),
      error: (props: object) => (
        <ErrorToast
          {...props}
          style={{ borderLeftColor: colors.danger }}
          text1Style={{ fontSize: 15, fontWeight: '600' }}
        />
      ),
      info: (props: object) => (
        <BaseToast
          {...props}
          style={{ borderLeftColor: colors.primary }}
          text1Style={{ fontSize: 15, fontWeight: '600' }}
        />
      ),
    }),
    [colors]
  );

  return (
    <>
      <NavigationContainer theme={theme}>
        <AppLockGate>
          <RootNavigator />
        </AppLockGate>
      </NavigationContainer>
      <StatusBar style={resolved === 'dark' ? 'light' : 'dark'} />
      <Toast config={toastConfig} />
    </>
  );
}

function AppRoot() {
  useEffect(() => {
    initSentry();
  }, []);

  return (
    <AppProviders>
      <ThemedNavigation />
    </AppProviders>
  );
}

export default wrapWithSentry(AppRoot);
