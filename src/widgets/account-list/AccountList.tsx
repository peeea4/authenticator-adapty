import { useFocusEffect } from '@react-navigation/native';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Alert,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { accountRepository } from '../../entities/account/api/accountRepository';
import type { AccountMeta } from '../../entities/account/model/types';
import { useAppTheme } from '../../app/providers/ThemeProvider';
import { secretsCache } from '../../features/secrets-cache/secretsCache';
import { EmptyStateHero } from '../empty-state-hero/EmptyStateHero';
import { AccountRow } from '../account-row/AccountRow';

type Props = {
  accounts: AccountMeta[];
  onRefresh: () => void;
  onAddPress: () => void;
  onScanPress: () => void;
};

export function AccountList({
  accounts,
  onRefresh,
  onAddPress,
  onScanPress,
}: Props) {
  const { t } = useTranslation();
  const { colors } = useAppTheme();
  const [tick, setTick] = useState(0);
  const [secretsEpoch, setSecretsEpoch] = useState(0);
  const loadSeq = useRef(0);
  const accountsRef = useRef(accounts);
  accountsRef.current = accounts;

  useEffect(() => {
    const id = setInterval(() => setTick((x) => x + 1), 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const seq = ++loadSeq.current;
    void (async () => {
      for (const a of accounts) {
        const s = await accountRepository.getSecret(a.id);
        if (seq !== loadSeq.current) return;
        if (s) secretsCache.set(a.id, s);
      }
      if (seq === loadSeq.current) {
        setSecretsEpoch((e) => e + 1);
      }
    })();
  }, [accounts]);

  useFocusEffect(
    useCallback(() => {
      let cancelled = false;
      void (async () => {
        const list = accountsRef.current;
        for (const a of list) {
          if (cancelled) return;
          const s = await accountRepository.getSecret(a.id);
          if (cancelled) return;
          if (s) secretsCache.set(a.id, s);
        }
        if (!cancelled) {
          setSecretsEpoch((e) => e + 1);
        }
      })();
      return () => {
        cancelled = true;
      };
    }, [])
  );

  const confirmDelete = (id: string) => {
    Alert.alert(t('delete'), t('delete_confirm'), [
      { text: t('cancel'), style: 'cancel' },
      {
        text: t('delete'),
        style: 'destructive',
        onPress: async () => {
          secretsCache.clear();
          await accountRepository.deleteAccount(id);
          onRefresh();
        },
      },
    ]);
  };

  if (accounts.length === 0) {
    return (
      <View style={[styles.empty, { backgroundColor: colors.bg }]}>
        <EmptyStateHero />
        <Text style={[styles.emptyTitle, { color: colors.text }]}>{t('empty_title')}</Text>
        <Text style={[styles.emptySub, { color: colors.textSecondary }]}>
          {t('empty_subtitle')}
        </Text>
        <Pressable
          onPress={onAddPress}
          style={({ pressed }) => [
            styles.cta,
            { backgroundColor: colors.primary, opacity: pressed ? 0.88 : 1 },
          ]}
        >
          <Text style={styles.ctaText}>{t('add_account')}</Text>
        </Pressable>
        <Pressable onPress={onScanPress} style={styles.secondaryBtn}>
          <Text style={[styles.secondaryTxt, { color: colors.primary }]}>{t('scan_qr')}</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <FlatList
      data={accounts}
      keyExtractor={(item) => item.id}
      contentContainerStyle={[styles.list, { backgroundColor: colors.bg }]}
      renderItem={({ item }) => (
        <AccountRow
          account={item}
          tick={tick}
          secretsEpoch={secretsEpoch}
          onDelete={confirmDelete}
        />
      )}
    />
  );
}

const styles = StyleSheet.create({
  list: {
    padding: 16,
    paddingBottom: 32,
    flexGrow: 1,
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  emptyTitle: { fontSize: 22, fontWeight: '700', marginTop: 12, textAlign: 'center' },
  emptySub: { fontSize: 15, marginTop: 8, textAlign: 'center', lineHeight: 22 },
  cta: {
    marginTop: 24,
    paddingVertical: 14,
    paddingHorizontal: 28,
    borderRadius: 14,
  },
  ctaText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  secondaryBtn: { marginTop: 16, padding: 8 },
  secondaryTxt: { fontSize: 16, fontWeight: '600' },
});
