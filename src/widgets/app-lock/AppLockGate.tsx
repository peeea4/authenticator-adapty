import React, { useEffect, useState } from 'react';
import { ActivityIndicator, AppState, StyleSheet, View } from 'react-native';

import { useAppTheme } from '../../app/providers/ThemeProvider';
import { usePremiumStore } from '../../app/stores/premiumStore';
import { useSessionStore } from '../../app/stores/sessionStore';
import { useSettingsStore } from '../../app/stores/settingsStore';
import { secretsCache } from '../../features/secrets-cache/secretsCache';
import { LockScreen } from './LockScreen';

export function AppLockGate({ children }: { children: React.ReactNode }) {
  const { colors } = useAppTheme();
  const appLockEnabled = useSettingsStore((s) => s.appLockEnabled);
  const isPremium = usePremiumStore((s) => s.isPremium);
  const appUnlocked = useSessionStore((s) => s.appUnlocked);
  const setAppUnlocked = useSessionStore((s) => s.setAppUnlocked);
  const [checking, setChecking] = useState(true);
  const [needsLock, setNeedsLock] = useState(false);

  useEffect(() => {
    let mounted = true;
    void (async () => {
      const need = appLockEnabled && isPremium;
      if (!mounted) return;
      setNeedsLock(need);
      if (!need) {
        setAppUnlocked(true);
      } else {
        setAppUnlocked(false);
      }
      setChecking(false);
    })();
    return () => {
      mounted = false;
    };
  }, [appLockEnabled, isPremium, setAppUnlocked]);

  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state !== 'background') return;
      secretsCache.clear();
      const lock =
        useSettingsStore.getState().appLockEnabled && usePremiumStore.getState().isPremium;
      if (lock) {
        useSessionStore.getState().setAppUnlocked(false);
      }
    });
    return () => sub.remove();
  }, []);

  if (checking) {
    return (
      <View style={[styles.center, { backgroundColor: colors.bg }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!needsLock || appUnlocked) {
    return <>{children}</>;
  }

  return (
    <View style={styles.flex}>
      <LockScreen />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
});
