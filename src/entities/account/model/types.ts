import type { TotpAlgorithm } from '../../../shared/lib/otpauth-parse/parseOtpauthUri';

export type AccountMeta = {
  id: string;
  /** Отображаемое имя (лейбл аккаунта) */
  name: string;
  issuer?: string;
  period: number;
  digits: 6 | 8;
  algorithm: TotpAlgorithm;
  sortOrder: number;
  createdAt: number;
};

export type AccountsIndexFile = {
  schemaVersion: number;
  accounts: AccountMeta[];
};
