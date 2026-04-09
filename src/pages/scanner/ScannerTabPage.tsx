import { CameraView, useCameraPermissions } from 'expo-camera';
import {
  useFocusEffect,
  useIsFocused,
  type CompositeScreenProps,
} from '@react-navigation/native';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import React, { useCallback, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAppTheme } from '../../app/providers/ThemeProvider';
import type { MainTabParamList, RootStackParamList } from '../../app/navigation/types';
import { useAccountsStore } from '../../app/stores/accountsStore';
import { usePremiumStore } from '../../app/stores/premiumStore';
import { accountRepository } from '../../entities/account/api/accountRepository';
import { secretsCache } from '../../features/secrets-cache/secretsCache';
import { OtpauthParseError } from '../../shared/lib/otpauth-parse/errors';
import { parseOtpauthUri } from '../../shared/lib/otpauth-parse/parseOtpauthUri';
import { PremiumBadge } from '../../widgets/premium-badge/PremiumBadge';

type Props = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, 'Scanner'>,
  NativeStackScreenProps<RootStackParamList>
>;

const THROTTLE_MS = 2000;

export function ScannerTabPage({ navigation }: Props) {
  const { t } = useTranslation();
  const { colors } = useAppTheme();
  const insets = useSafeAreaInsets();
  const isFocused = useIsFocused();
  const refresh = useAccountsStore((s) => s.refresh);
  const isPremium = usePremiumStore((s) => s.isPremium);
  const premiumLoading = usePremiumStore((s) => s.loading);
  const [permission, requestPermission] = useCameraPermissions();
  const lastScan = useRef(0);
  const lastHandledPayload = useRef<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [cameraOn, setCameraOn] = useState(true);

  useFocusEffect(
    useCallback(() => {
      lastHandledPayload.current = null;
      lastScan.current = 0;
      setCameraOn(true);
      return () => {
        lastHandledPayload.current = null;
      };
    }, [])
  );

  const openPaywall = () => {
    navigation.getParent()?.navigate('Paywall', { from: 'scanner_tab' });
  };

  const handleBarCode = useCallback(
    async ({ data }: { data: string }) => {
      const now = Date.now();
      if (data === lastHandledPayload.current) return;
      if (now - lastScan.current < THROTTLE_MS || busy) return;
      lastScan.current = now;
      setError(null);
      let parsed;
      try {
        parsed = parseOtpauthUri(data);
      } catch (e) {
        const msg = e instanceof OtpauthParseError ? e.message : t('scanner_invalid');
        setError(msg);
        return;
      }
      setBusy(true);
      setCameraOn(false);
      try {
        const meta = await accountRepository.saveAccount(
          {
            name: parsed.accountName,
            issuer: parsed.issuer,
            period: parsed.period,
            digits: parsed.digits,
            algorithm: parsed.algorithm,
          },
          parsed.secret
        );
        secretsCache.set(meta.id, parsed.secret);
        lastHandledPayload.current = data;
        await refresh();
        navigation.navigate('Accounts');
      } catch {
        setError(t('error'));
        setCameraOn(true);
      } finally {
        setBusy(false);
      }
    },
    [busy, navigation, refresh, t]
  );

  if (premiumLoading) {
    return (
      <View style={[styles.center, { backgroundColor: colors.bg, paddingTop: insets.top }]}>
        <Text style={{ color: colors.textSecondary }}>…</Text>
      </View>
    );
  }

  if (!isPremium) {
    return (
      <View style={[styles.locked, { backgroundColor: colors.bg, paddingTop: insets.top + 8 }]}>
        <View style={styles.scannerTitleRow}>
          <Text style={[styles.screenTitle, { color: colors.text }]}>{t('scanner_title')}</Text>
          <PremiumBadge compact />
        </View>
        <View style={[styles.lockIcon, { backgroundColor: colors.primaryMuted }]}>
          <Ionicons name="qr-code-outline" size={48} color={colors.primary} />
        </View>
        <Text style={[styles.lockedTitle, { color: colors.text }]}>{t('premium_required')}</Text>
        <Text style={[styles.lockedSub, { color: colors.textSecondary }]}>{t('empty_subtitle')}</Text>
        <Pressable
          onPress={openPaywall}
          style={({ pressed }) => [
            styles.cta,
            { backgroundColor: colors.primary, opacity: pressed ? 0.9 : 1 },
          ]}
        >
          <Text style={styles.ctaTxt}>{t('open_paywall')}</Text>
        </Pressable>
      </View>
    );
  }

  if (!permission) {
    return (
      <View style={[styles.center, { backgroundColor: colors.bg, paddingTop: insets.top }]}>
        <Text style={{ color: colors.text }}>…</Text>
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={[styles.center, { backgroundColor: colors.bg, padding: 24, paddingTop: insets.top + 24 }]}>
        <Text style={[styles.denied, { color: colors.text }]}>{t('camera_denied')}</Text>
        <Pressable
          onPress={() => requestPermission()}
          style={[styles.btn, { backgroundColor: colors.primary }]}
        >
          <Text style={styles.btnTxt}>{t('try_again')}</Text>
        </Pressable>
        <Pressable onPress={() => Linking.openSettings()} style={{ marginTop: 12 }}>
          <Text style={{ color: colors.primary, fontWeight: '600' }}>{t('camera_open_settings')}</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.flex}>
      {isFocused && cameraOn ? (
        <CameraView
          style={StyleSheet.absoluteFill}
          facing="back"
          barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
          onBarcodeScanned={handleBarCode}
          active
        />
      ) : (
        <View style={[StyleSheet.absoluteFill, { backgroundColor: '#000' }]} />
      )}
      <View
        style={[styles.topBar, { paddingTop: insets.top + 8 }]}
        pointerEvents="none"
      >
        <Text style={[styles.topTitle, { color: '#fff' }]}>{t('scanner_title')}</Text>
      </View>
      <View style={styles.overlay} pointerEvents="none">
        <View style={[styles.frame, { borderColor: colors.primary }]} />
      </View>
      <View
        style={[
          styles.footer,
          { backgroundColor: colors.surface, paddingBottom: Math.max(insets.bottom, 20) },
        ]}
      >
        <Text style={[styles.hint, { color: colors.textSecondary }]}>{t('scanner_hint')}</Text>
        {error ? <Text style={[styles.err, { color: colors.danger }]}>{error}</Text> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: '#000' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  locked: { flex: 1, padding: 28, justifyContent: 'center', alignItems: 'center' },
  lockIcon: {
    width: 100,
    height: 100,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  lockedTitle: { fontSize: 20, fontWeight: '700', textAlign: 'center' },
  lockedSub: { fontSize: 15, lineHeight: 22, textAlign: 'center', marginTop: 10 },
  cta: { marginTop: 28, paddingVertical: 14, paddingHorizontal: 28, borderRadius: 14 },
  ctaTxt: { color: '#fff', fontSize: 16, fontWeight: '600' },
  denied: { fontSize: 16, textAlign: 'center', marginBottom: 16 },
  btn: { paddingVertical: 12, paddingHorizontal: 20, borderRadius: 12 },
  btnTxt: { color: '#fff', fontWeight: '600' },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
  },
  frame: {
    width: 260,
    height: 260,
    borderWidth: 2,
    borderRadius: 16,
    backgroundColor: 'transparent',
  },
  topBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  topTitle: { fontSize: 17, fontWeight: '600', textShadowColor: 'rgba(0,0,0,0.75)', textShadowRadius: 4 },
  screenTitle: { fontSize: 22, fontWeight: '700' },
  scannerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 16,
    paddingHorizontal: 8,
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 20,
    paddingBottom: 32,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  hint: { fontSize: 14, textAlign: 'center' },
  err: { marginTop: 8, textAlign: 'center', fontSize: 14 },
});
