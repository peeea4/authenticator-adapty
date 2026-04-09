import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAppTheme } from '../../app/providers/ThemeProvider';
import type { RootStackParamList } from '../../app/navigation/types';
import { useAccountsStore } from '../../app/stores/accountsStore';
import { accountRepository } from '../../entities/account/api/accountRepository';
import { secretsCache } from '../../features/secrets-cache/secretsCache';
import { OtpauthParseError } from '../../shared/lib/otpauth-parse/errors';
import { normalizeTotpSecretInput } from '../../shared/lib/otpauth-parse/parseOtpauthUri';
import { ScreenHeader } from '../../widgets/screen-header/ScreenHeader';

type Props = NativeStackScreenProps<RootStackParamList, 'AddManual'>;

export function AddManualPage({ navigation }: Props) {
  const { t } = useTranslation();
  const { colors } = useAppTheme();
  const refresh = useAccountsStore((s) => s.refresh);
  const [issuer, setIssuer] = useState('');
  const [name, setName] = useState('');
  const [secret, setSecret] = useState('');
  const [saving, setSaving] = useState(false);

  const onSave = async () => {
    const trimmedName = name.trim();
    if (!trimmedName) {
      Alert.alert(t('error'), t('account_name'));
      return;
    }
    let normalized: string;
    try {
      normalized = normalizeTotpSecretInput(secret);
    } catch (e) {
      const msg = e instanceof OtpauthParseError ? e.message : String(e);
      Alert.alert(t('error'), msg);
      return;
    }
    setSaving(true);
    try {
      const meta = await accountRepository.saveAccount(
        {
          name: trimmedName,
          issuer: issuer.trim() || undefined,
          period: 30,
          digits: 6,
          algorithm: 'sha1',
        },
        normalized
      );
      secretsCache.set(meta.id, normalized);
      await refresh();
      navigation.goBack();
    } catch {
      Alert.alert(t('error'), 'SecureStore');
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={[styles.flex, { backgroundColor: colors.bg }]} edges={['top', 'left', 'right']}>
      <ScreenHeader title={t('manual_title')} colors={colors} onClose={() => navigation.goBack()} />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
      <ScrollView contentContainerStyle={styles.pad}>
        <Text style={[styles.label, { color: colors.textSecondary }]}>{t('issuer')}</Text>
        <TextInput
          value={issuer}
          onChangeText={setIssuer}
          placeholder="GitHub"
          placeholderTextColor={colors.textSecondary}
          style={[
            styles.input,
            { color: colors.text, borderColor: colors.border, backgroundColor: colors.surface },
          ]}
          autoCapitalize="none"
          autoCorrect={false}
        />
        <Text style={[styles.label, { color: colors.textSecondary }]}>{t('account_name')}</Text>
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="user@example.com"
          placeholderTextColor={colors.textSecondary}
          style={[
            styles.input,
            { color: colors.text, borderColor: colors.border, backgroundColor: colors.surface },
          ]}
          autoCapitalize="none"
        />
        <Text style={[styles.label, { color: colors.textSecondary }]}>{t('secret_key')}</Text>
        <TextInput
          value={secret}
          onChangeText={setSecret}
          placeholder="JBSWY3DPEHPK3PXP"
          placeholderTextColor={colors.textSecondary}
          style={[
            styles.input,
            styles.secret,
            { color: colors.text, borderColor: colors.border, backgroundColor: colors.surface },
          ]}
          autoCapitalize="characters"
          autoCorrect={false}
        />
        <Pressable
          onPress={onSave}
          disabled={saving}
          style={({ pressed }) => [
            styles.btn,
            { backgroundColor: colors.primary, opacity: pressed || saving ? 0.85 : 1 },
          ]}
        >
          <Text style={styles.btnTxt}>{t('save')}</Text>
        </Pressable>
      </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  pad: { padding: 20, paddingBottom: 40 },
  label: { fontSize: 13, fontWeight: '600', marginBottom: 6 },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    marginBottom: 16,
  },
  secret: { fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace' },
  btn: {
    marginTop: 8,
    paddingVertical: 15,
    borderRadius: 14,
    alignItems: 'center',
  },
  btnTxt: { color: '#fff', fontSize: 17, fontWeight: '600' },
});
