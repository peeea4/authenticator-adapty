import { Ionicons } from '@expo/vector-icons';
import * as LocalAuthentication from 'expo-local-authentication';
import React, { useCallback, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, Platform, StyleSheet, Text, View } from 'react-native';
import { TouchableOpacity } from 'react-native-gesture-handler';
import { SafeAreaView } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';

import { useAppTheme } from '../../app/providers/ThemeProvider';
import { useSessionStore } from '../../app/stores/sessionStore';

const SILENT_AUTH_ERRORS = new Set<string>(['user_cancel', 'system_cancel', 'app_cancel']);

export function LockScreen() {
  const { t } = useTranslation();
  const { colors } = useAppTheme();
  const setAppUnlocked = useSessionStore((s) => s.setAppUnlocked);
  const [busy, setBusy] = useState(false);
  const runningRef = useRef(false);

  const tryBiometric = useCallback(async () => {
    if (runningRef.current) return;
    runningRef.current = true;
    setBusy(true);
    try {
      const has = await LocalAuthentication.hasHardwareAsync();
      const enrolled = await LocalAuthentication.isEnrolledAsync();
      if (!has || !enrolled) {
        Toast.show({ type: 'info', text1: t('lock_biometric_unavailable') });
        return;
      }

      /**
       * На iOS при disableDeviceFallback: true нативный модуль сразу отдаёт missing_usage_description,
       * если в собранном Info.plist нет NSFaceIDUsageDescription (часто устаревший dev client).
       * Политика deviceOwnerAuthentication + пустой fallbackLabel на iOS убирает отдельную кнопку «Пароль» в диалоге.
       */
      const r = await LocalAuthentication.authenticateAsync({
        promptMessage: t('face_id'),
        cancelLabel: t('cancel'),
        disableDeviceFallback: false,
        ...(Platform.OS === 'ios' ? { fallbackLabel: '' } : {}),
      });

      if (r.success) {
        setAppUnlocked(true);
        return;
      }

      if (!SILENT_AUTH_ERRORS.has(r.error)) {
        Toast.show({
          type: 'error',
          text1: t('error'),
          text2: r.error,
        });
      }
    } catch {
      Toast.show({ type: 'error', text1: t('error') });
    } finally {
      runningRef.current = false;
      setBusy(false);
    }
  }, [setAppUnlocked, t]);

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: colors.bg }]} edges={['top', 'bottom', 'left', 'right']}>
      <View style={styles.card}>
        <Ionicons name="lock-closed-outline" size={44} color={colors.primary} style={styles.icon} />
        <Text style={[styles.title, { color: colors.text }]}>{t('lock_title')}</Text>
        <Text style={[styles.sub, { color: colors.textSecondary }]}>{t('lock_subtitle')}</Text>
        <TouchableOpacity
          activeOpacity={0.88}
          disabled={busy}
          onPress={() => void tryBiometric()}
          style={[
            styles.btn,
            { backgroundColor: colors.primary, opacity: busy ? 0.75 : 1 },
          ]}
          hitSlop={{ top: 8, bottom: 8, left: 16, right: 16 }}
        >
          {busy ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.btnTxt}>{t('lock_use_face_id')}</Text>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: 'center', padding: 24 },
  card: { alignItems: 'center' },
  icon: { marginBottom: 12 },
  title: { fontSize: 22, fontWeight: '700' },
  sub: { fontSize: 15, textAlign: 'center', marginTop: 8, marginBottom: 24, lineHeight: 22 },
  btn: {
    width: '100%',
    maxWidth: 280,
    minHeight: 50,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnTxt: { color: '#fff', fontSize: 17, fontWeight: '600' },
});
