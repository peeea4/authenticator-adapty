import * as SecureStore from 'expo-secure-store';
import { randomUUID } from 'expo-crypto';

import { ACCOUNTS_SCHEMA_VERSION, STORAGE } from '../../../shared/config/storageKeys';
import type { AccountMeta, AccountsIndexFile } from '../model/types';

async function readIndex(): Promise<AccountsIndexFile> {
  const raw = await SecureStore.getItemAsync(STORAGE.ACCOUNTS_INDEX);
  if (!raw) {
    return { schemaVersion: ACCOUNTS_SCHEMA_VERSION, accounts: [] };
  }
  try {
    const parsed = JSON.parse(raw) as AccountsIndexFile;
    if (!parsed.accounts || !Array.isArray(parsed.accounts)) {
      return { schemaVersion: ACCOUNTS_SCHEMA_VERSION, accounts: [] };
    }
    if (parsed.schemaVersion !== ACCOUNTS_SCHEMA_VERSION) {
      return migrateIndex(parsed);
    }
    return parsed;
  } catch {
    return { schemaVersion: ACCOUNTS_SCHEMA_VERSION, accounts: [] };
  }
}

function migrateIndex(prev: AccountsIndexFile): AccountsIndexFile {
  if (prev.schemaVersion < ACCOUNTS_SCHEMA_VERSION) {
    return {
      schemaVersion: ACCOUNTS_SCHEMA_VERSION,
      accounts: prev.accounts.map((a, i) => ({
        ...a,
        sortOrder: typeof a.sortOrder === 'number' ? a.sortOrder : i,
        createdAt: typeof a.createdAt === 'number' ? a.createdAt : Date.now(),
      })),
    };
  }
  return prev;
}

async function writeIndex(index: AccountsIndexFile): Promise<void> {
  await SecureStore.setItemAsync(STORAGE.ACCOUNTS_INDEX, JSON.stringify(index));
}

export const accountRepository = {
  async listMeta(): Promise<AccountMeta[]> {
    const { accounts } = await readIndex();
    return [...accounts].sort((a, b) => a.sortOrder - b.sortOrder);
  },

  async getSecret(accountId: string): Promise<string | null> {
    return SecureStore.getItemAsync(STORAGE.secretKey(accountId));
  },

  async saveAccount(
    meta: Omit<AccountMeta, 'id' | 'sortOrder' | 'createdAt'>,
    secretBase32: string
  ): Promise<AccountMeta> {
    const index = await readIndex();
    const id = randomUUID();
    const nextOrder =
      index.accounts.length === 0
        ? 0
        : Math.max(...index.accounts.map((a) => a.sortOrder)) + 1;
    const full: AccountMeta = {
      ...meta,
      id,
      sortOrder: nextOrder,
      createdAt: Date.now(),
    };
    index.accounts.push(full);
    await SecureStore.setItemAsync(STORAGE.secretKey(id), secretBase32);
    await writeIndex(index);
    return full;
  },

  async deleteAccount(accountId: string): Promise<void> {
    const index = await readIndex();
    index.accounts = index.accounts.filter((a) => a.id !== accountId);
    await SecureStore.deleteItemAsync(STORAGE.secretKey(accountId));
    await writeIndex(index);
  },

  async deleteAllAccounts(): Promise<void> {
    const index = await readIndex();
    for (const a of index.accounts) {
      await SecureStore.deleteItemAsync(STORAGE.secretKey(a.id));
    }
    await SecureStore.deleteItemAsync(STORAGE.ACCOUNTS_INDEX);
  },

  async updateMeta(
    accountId: string,
    patch: Partial<Pick<AccountMeta, 'name' | 'issuer'>>
  ): Promise<void> {
    const index = await readIndex();
    const acc = index.accounts.find((a) => a.id === accountId);
    if (!acc) return;
    Object.assign(acc, patch);
    await writeIndex(index);
  },
};
