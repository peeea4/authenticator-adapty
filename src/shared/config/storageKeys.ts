export const STORAGE = {
  ACCOUNTS_INDEX: 'accounts_index_v2',
  secretKey: (accountId: string) => `totp_secret__${accountId}`,
} as const;

export const ACCOUNTS_SCHEMA_VERSION = 2;
