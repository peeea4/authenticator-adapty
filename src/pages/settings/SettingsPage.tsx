import { Ionicons } from '@expo/vector-icons';
import { type CompositeScreenProps } from '@react-navigation/native';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React from 'react';
import { useTranslation } from 'react-i18next';
import {
  Alert,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';

import { resetAllAppData } from '../../features/app-reset/resetAllAppData';
import { useAppTheme } from '../../app/providers/ThemeProvider';
import type { MainTabParamList, RootStackParamList } from '../../app/navigation/types';
import { usePremiumStore } from '../../app/stores/premiumStore';
import {
  type AppLanguage,
  type ThemePreference,
  useSettingsStore,
} from '../../app/stores/settingsStore';
import { PremiumBadge } from '../../widgets/premium-badge/PremiumBadge';

type Props = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, 'Settings'>,
  NativeStackScreenProps<RootStackParamList>
>;

export function SettingsPage({ navigation }: Props) {
  const { t } = useTranslation();
  const { colors } = useAppTheme();
  const theme = useSettingsStore((s) => s.theme);
  const setTheme = useSettingsStore((s) => s.setTheme);
  const language = useSettingsStore((s) => s.language);
  const setLanguage = useSettingsStore((s) => s.setLanguage);
  const appLockEnabled = useSettingsStore((s) => s.appLockEnabled);
  const setAppLockEnabled = useSettingsStore((s) => s.setAppLockEnabled);
  const isPremium = usePremiumStore((s) => s.isPremium);

  const requirePremium = (enable: boolean, action: () => void) => {
    if (enable && !isPremium) {
      navigation.navigate('Paywall', { from: 'settings_toggle' });
      return;
    }
    action();
  };

  const themeOptions: { key: ThemePreference; label: string }[] = [
    { key: 'light', label: t('theme_light') },
    { key: 'dark', label: t('theme_dark') },
    { key: 'system', label: t('theme_system') },
  ];

  const langOptions: { key: AppLanguage; label: string }[] = [
    { key: 'ru', label: 'Русский' },
    { key: 'en', label: 'English' },
  ];

  const onResetData = () => {
    Alert.alert(t('settings_reset_title'), t('settings_reset_confirm'), [
      { text: t('cancel'), style: 'cancel' },
      {
        text: t('settings_reset_action'),
        style: 'destructive',
        onPress: () => {
          void (async () => {
            try {
              await resetAllAppData();
              Toast.show({ type: 'success', text1: t('settings_reset_done') });
              const rootNav = navigation.getParent()?.getParent();
              rootNav?.reset({ index: 0, routes: [{ name: 'Onboarding' }] });
            } catch {
              Toast.show({ type: 'error', text1: t('error') });
            }
          })();
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg }]} edges={['top', 'left', 'right']}>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
      <Text style={[styles.screenTitle, { color: colors.text }]}>{t('settings_title')}</Text>

      {!isPremium ? (
        <Pressable
          onPress={() => navigation.navigate('Paywall', { from: 'settings_upgrade' })}
          style={({ pressed }) => [
            styles.upgradeHero,
            {
              backgroundColor: '#F59E0B',
              borderColor: '#B45309',
              opacity: pressed ? 0.92 : 1,
            },
          ]}
        >
          <Text style={styles.upgradeHeroTitle}>{t('settings_upgrade_cta')}</Text>
          <Text style={styles.upgradeHeroSub}>{t('paywall_subtitle')}</Text>
        </Pressable>
      ) : null}

      <Text style={[styles.section, { color: colors.textSecondary }]}>{t('paywall_title')}</Text>
      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <View style={[styles.rowSwitch, { borderBottomWidth: 0 }]}>
          <View style={styles.switchLabel}>
            <View style={styles.labelWithBadge}>
              <Text style={[styles.rowLabel, { color: colors.text }]}>{t('settings_app_lock')}</Text>
              <PremiumBadge compact />
            </View>
            <Text style={[styles.sub, { color: colors.textSecondary }]}>
              {t('settings_app_lock_sub')}
            </Text>
          </View>
          <Switch
            value={appLockEnabled && isPremium}
            onValueChange={(v) => requirePremium(v, () => setAppLockEnabled(v))}
            trackColor={{ false: colors.border, true: colors.primaryMuted }}
            thumbColor={appLockEnabled && isPremium ? colors.primary : '#f4f3f4'}
          />
        </View>
      </View>

      <Text style={[styles.section, { color: colors.textSecondary }]}>{t('theme')}</Text>
      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        {themeOptions.map((o) => (
          <Pressable
            key={o.key}
            onPress={() => setTheme(o.key)}
            style={[styles.row, { borderBottomColor: colors.border }]}
          >
            <Text style={[styles.rowLabel, { color: colors.text }]}>{o.label}</Text>
            <View style={styles.checkSlot}>
              {theme === o.key ? (
                <Ionicons name="checkmark-circle" size={22} color={colors.primary} />
              ) : null}
            </View>
          </Pressable>
        ))}
      </View>

      <Text style={[styles.section, { color: colors.textSecondary }]}>{t('language')}</Text>
      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        {langOptions.map((o) => (
          <Pressable
            key={o.key}
            onPress={() => setLanguage(o.key)}
            style={[styles.row, { borderBottomColor: colors.border }]}
          >
            <Text style={[styles.rowLabel, { color: colors.text }]}>{o.label}</Text>
            <View style={styles.checkSlot}>
              {language === o.key ? (
                <Ionicons name="checkmark-circle" size={22} color={colors.primary} />
              ) : null}
            </View>
          </Pressable>
        ))}
      </View>

      <Pressable
        onPress={() => Linking.openURL('https://apps.apple.com/account/subscriptions')}
        style={styles.linkBtn}
      >
        <Text style={[styles.linkTxt, { color: colors.primary }]}>{t('paywall_manage')}</Text>
      </Pressable>

      <Text style={[styles.section, { color: colors.textSecondary }]}>{t('settings_data')}</Text>
      <Pressable
        onPress={onResetData}
        style={({ pressed }) => [
          styles.resetBtn,
          {
            borderColor: colors.danger,
            backgroundColor: colors.surface,
            opacity: pressed ? 0.88 : 1,
          },
        ]}
      >
        <Text style={[styles.resetBtnTxt, { color: colors.danger }]}>{t('settings_reset_data')}</Text>
      </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { flex: 1 },
  scrollContent: { paddingBottom: 32 },
  screenTitle: {
    fontSize: 28,
    fontWeight: '700',
    paddingHorizontal: 16,
    paddingTop: 4,
    paddingBottom: 16,
  },
  upgradeHero: {
    marginHorizontal: 16,
    marginBottom: 8,
    paddingVertical: 20,
    paddingHorizontal: 20,
    borderRadius: 16,
    borderWidth: 2,
  },
  upgradeHeroTitle: {
    color: '#1C1917',
    fontSize: 20,
    fontWeight: '800',
    textAlign: 'center',
  },
  upgradeHeroSub: {
    color: '#44403C',
    fontSize: 14,
    marginTop: 8,
    textAlign: 'center',
    lineHeight: 20,
  },
  section: { fontSize: 13, fontWeight: '600', marginLeft: 20, marginTop: 20, marginBottom: 8 },
  card: {
    marginHorizontal: 16,
    borderRadius: 14,
    borderWidth: 1,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  rowSwitch: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  rowLabel: { fontSize: 16, flex: 1 },
  checkSlot: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  switchLabel: { flex: 1, marginRight: 12 },
  sub: { fontSize: 13, marginTop: 4 },
  labelWithBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  linkBtn: { padding: 20, alignItems: 'center' },
  linkTxt: { fontSize: 15, fontWeight: '500' },
  resetBtn: {
    marginHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
  },
  resetBtnTxt: { fontSize: 16, fontWeight: '600' },
});
