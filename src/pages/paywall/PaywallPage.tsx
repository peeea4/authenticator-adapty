import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';

import { useAppTheme } from '../../app/providers/ThemeProvider';
import type { RootStackParamList } from '../../app/navigation/types';
import { usePremiumStore } from '../../app/stores/premiumStore';
import { presentAdaptyPaywall } from '../../shared/lib/adapty/presentPaywall';
import { subscriptionService } from '../../shared/lib/adapty/subscriptionService';
import { ScreenHeader } from '../../widgets/screen-header/ScreenHeader';

type Props = NativeStackScreenProps<RootStackParamList, 'Paywall'>;

export function PaywallPage({ navigation }: Props) {
  const { t } = useTranslation();
  const { colors } = useAppTheme();
  const refresh = usePremiumStore((s) => s.refresh);
  const [loading, setLoading] = useState(false);

  const onShowPaywall = async () => {
    setLoading(true);
    try {
      const r = await presentAdaptyPaywall();
      await refresh();
      if (r === 'error' || r === 'skipped') {
        Toast.show({
          type: 'info',
          text1: t('paywall_subtitle'),
          text2: r === 'skipped' ? 'Настройте EXPO_PUBLIC_ADAPTY_SDK_KEY' : undefined,
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const onRestore = async () => {
    setLoading(true);
    try {
      const ok = await subscriptionService.restore();
      await refresh();
      Toast.show({
        type: ok ? 'success' : 'error',
        text1: ok ? t('restore') : t('error'),
      });
      if (ok) navigation.goBack();
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: colors.bg }]} edges={['top', 'left', 'right', 'bottom']}>
      <ScreenHeader title={t('paywall_title')} colors={colors} onClose={() => navigation.goBack()} />
      <View style={styles.body}>
      <Text style={[styles.sub, { color: colors.textSecondary }]}>{t('paywall_subtitle')}</Text>
      {loading ? (
        <ActivityIndicator size="large" color={colors.primary} style={{ marginTop: 24 }} />
      ) : (
        <>
          <Pressable
            onPress={onShowPaywall}
            style={({ pressed }) => [
              styles.btn,
              { backgroundColor: colors.primary, opacity: pressed ? 0.9 : 1 },
            ]}
          >
            <Text style={styles.btnTxt}>{t('paywall_show')}</Text>
          </Pressable>
          <Pressable onPress={onRestore} style={styles.restore}>
            <Text style={[styles.restoreTxt, { color: colors.primary }]}>{t('restore')}</Text>
          </Pressable>
        </>
      )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  body: { flex: 1, padding: 24 },
  sub: { fontSize: 16, lineHeight: 24 },
  btn: {
    marginTop: 28,
    paddingVertical: 15,
    borderRadius: 14,
    alignItems: 'center',
  },
  btnTxt: { color: '#fff', fontSize: 17, fontWeight: '600' },
  restore: { marginTop: 20, alignItems: 'center', padding: 12 },
  restoreTxt: { fontSize: 16, fontWeight: '500' },
});
