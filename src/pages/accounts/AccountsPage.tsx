import type { CompositeScreenProps } from '@react-navigation/native';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAccountsStore } from '../../app/stores/accountsStore';
import { useAppTheme } from '../../app/providers/ThemeProvider';
import type { MainTabParamList } from '../../app/navigation/types';
import type { RootStackParamList } from '../../app/navigation/types';
import { AccountList } from '../../widgets/account-list/AccountList';

type Props = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, 'Accounts'>,
  NativeStackScreenProps<RootStackParamList>
>;

export function AccountsPage({ navigation }: Props) {
  const { t } = useTranslation();
  const { colors } = useAppTheme();
  const accounts = useAccountsStore((s) => s.accounts);
  const loading = useAccountsStore((s) => s.loading);
  const refresh = useAccountsStore((s) => s.refresh);

  const onRefresh = useCallback(() => {
    void refresh();
  }, [refresh]);

  const openAdd = () => navigation.navigate('AddManual');
  const openScannerTab = () => navigation.navigate('Scanner');

  if (loading && accounts.length === 0) {
    return (
      <SafeAreaView style={[styles.flex, { backgroundColor: colors.bg }]} edges={['top', 'left', 'right']}>
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.flex, { backgroundColor: colors.bg }]} edges={['top', 'left', 'right']}>
      <Text style={[styles.screenTitle, { color: colors.text }]}>{t('tabs_accounts')}</Text>
      <AccountList
        accounts={accounts}
        onRefresh={onRefresh}
        onAddPress={openAdd}
        onScanPress={openScannerTab}
      />
      <Text style={[styles.hint, { color: colors.textSecondary }]}>{t('time_check_hint')}</Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  screenTitle: {
    fontSize: 28,
    fontWeight: '700',
    paddingHorizontal: 16,
    paddingTop: 4,
    paddingBottom: 8,
  },
  hint: { fontSize: 12, paddingHorizontal: 16, paddingBottom: 12, lineHeight: 16 },
});
