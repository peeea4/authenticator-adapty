import { Ionicons } from '@expo/vector-icons';
import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import {
  AccessibilityInfo,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Toast from 'react-native-toast-message';

import type { AccountMeta } from '../../entities/account/model/types';
import { copyCodeToClipboard } from '../../features/copy-totp/copyCodeToClipboard';
import { secretsCache } from '../../features/secrets-cache/secretsCache';
import { useAppTheme } from '../../app/providers/ThemeProvider';
import { generateTotpCode } from '../../shared/lib/totp/generateTotp';
import { getTotpRemainingSeconds } from '../../shared/lib/totp/totpTime';

type Props = {
  account: AccountMeta;
  tick: number;
  /** Меняется после подгрузки секретов в кэш, чтобы перечитать secretsCache.get */
  secretsEpoch: number;
  onDelete: (id: string) => void;
};

export function AccountRow({ account, tick: _tick, secretsEpoch, onDelete }: Props) {
  const { t } = useTranslation();
  const { colors } = useAppTheme();
  const secret = secretsCache.get(account.id);

  const { code, remaining } = useMemo(() => {
    if (!secret) {
      return { code: '------', remaining: account.period };
    }
    try {
      const c = generateTotpCode({
        secretBase32: secret,
        period: account.period,
        digits: account.digits,
        algorithm: account.algorithm,
      });
      const r = getTotpRemainingSeconds(account.period);
      return { code: c, remaining: r };
    } catch (error) {
      console.error(error);
      return { code: 'ERR', remaining: account.period };
    }
  }, [secret, account, _tick, secretsEpoch]);

  const warn = remaining <= 5;
  const subtitle = [account.issuer, account.name].filter(Boolean).join(' · ');

  const onCopy = async () => {
    if (!secret || code.length < 6) return;
    await copyCodeToClipboard(code);
    Toast.show({ type: 'success', text1: t('copy_done') });
    AccessibilityInfo.announceForAccessibility(t('copy_done'));
  };

  const onLongDelete = () => onDelete(account.id);

  return (
    <View
      style={[
        styles.row,
        { backgroundColor: colors.surface, borderColor: colors.border },
      ]}
    >
      <View style={styles.rowTop}>
        <Pressable
          onPress={onCopy}
          onLongPress={onLongDelete}
          accessibilityRole="button"
          accessibilityLabel={`${subtitle}, ${code}`}
          accessibilityHint={t('copy_done')}
          style={({ pressed }) => [styles.titleTap, { opacity: pressed ? 0.85 : 1 }]}
        >
          <Text style={[styles.title, { color: colors.text }]} numberOfLines={1}>
            {account.issuer ?? account.name}
          </Text>
        </Pressable>
        <View style={styles.rowActions}>
          <Text
            style={[styles.timer, { color: warn ? colors.timerWarn : colors.textSecondary }]}
          >
            {remaining}s
          </Text>
          <Pressable
            onPress={() => onDelete(account.id)}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel={t('delete')}
            accessibilityHint={t('delete_account_hint')}
            style={({ pressed }) => [styles.deleteBtn, { opacity: pressed ? 0.65 : 1 }]}
          >
            <Ionicons name="trash-outline" size={22} color={colors.danger} />
          </Pressable>
        </View>
      </View>
      <Pressable
        onPress={onCopy}
        onLongPress={onLongDelete}
        accessibilityRole="button"
        accessibilityLabel={`${subtitle}, ${code}`}
        accessibilityHint={t('copy_done')}
        style={({ pressed }) => [{ opacity: pressed ? 0.92 : 1 }]}
      >
        {account.issuer ? (
          <Text style={[styles.sub, { color: colors.textSecondary }]} numberOfLines={1}>
            {account.name}
          </Text>
        ) : null}
        <Text
          style={[styles.code, { color: colors.text }]}
          selectable={false}
          numberOfLines={1}
        >
          {account.digits === 8
            ? `${code.slice(0, 4)} ${code.slice(4)}`
            : `${code.slice(0, 3)} ${code.slice(3)}`}
        </Text>
        <View style={[styles.barBg, { backgroundColor: colors.border }]}>
          <View
            style={[
              styles.barFg,
              {
                width: `${(remaining / account.period) * 100}%`,
                backgroundColor: warn ? colors.timerWarn : colors.primary,
              },
            ]}
          />
        </View>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    marginBottom: 12,
  },
  rowTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  titleTap: {
    flex: 1,
    minWidth: 0,
    marginRight: 4,
  },
  title: {
    fontSize: 17,
    fontWeight: '600',
  },
  rowActions: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 0,
  },
  deleteBtn: {
    marginLeft: 4,
    padding: 2,
  },
  sub: {
    fontSize: 14,
    marginTop: 2,
  },
  timer: {
    fontSize: 15,
    fontVariant: ['tabular-nums'],
    fontWeight: '500',
  },
  code: {
    fontSize: 32,
    fontWeight: '600',
    letterSpacing: 2,
    marginTop: 12,
    fontVariant: ['tabular-nums'],
  },
  barBg: {
    height: 4,
    borderRadius: 2,
    marginTop: 14,
    overflow: 'hidden',
  },
  barFg: {
    height: '100%',
    borderRadius: 2,
  },
});
