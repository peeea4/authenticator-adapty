import AsyncStorage from '@react-native-async-storage/async-storage';

import { useAccountsStore } from '../../app/stores/accountsStore';
import { usePremiumStore } from '../../app/stores/premiumStore';
import { useSessionStore } from '../../app/stores/sessionStore';
import { useSettingsStore } from '../../app/stores/settingsStore';
import { accountRepository } from '../../entities/account/api/accountRepository';
import { secretsCache } from '../secrets-cache/secretsCache';

const SETTINGS_STORAGE_KEY = 'app-settings-v1';

export async function resetAllAppData(): Promise<void> {
  await accountRepository.deleteAllAccounts();
  secretsCache.clear();
  await AsyncStorage.removeItem(SETTINGS_STORAGE_KEY);

  useSettingsStore.setState({
    theme: 'system',
    language: 'ru',
    onboardingCompleted: false,
    appLockEnabled: false,
  });

  useAccountsStore.setState({ accounts: [], loading: false, error: null });
  useSessionStore.getState().setAppUnlocked(true);
  await usePremiumStore.getState().refresh();
}
