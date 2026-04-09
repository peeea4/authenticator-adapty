import { OtpauthParseError } from './errors';

export type TotpAlgorithm = 'sha1' | 'sha256' | 'sha512';

export type ParsedOtpauth = {
  type: 'totp';
  secret: string;
  issuer?: string;
  accountName: string;
  algorithm: TotpAlgorithm;
  digits: 6 | 8;
  period: number;
};

const BASE32_RE = /^[A-Z2-7]+=*$/i;

export function normalizeTotpSecretInput(secret: string): string {
  const s = secret.replace(/\s+/g, '').toUpperCase();
  if (!BASE32_RE.test(s)) {
    throw new OtpauthParseError('INVALID_BASE32', 'Секрет не похож на Base32');
  }
  return s;
}

function normalizeBase32(secret: string): string {
  return normalizeTotpSecretInput(secret);
}

function mapAlgorithm(raw: string | null): TotpAlgorithm {
  if (!raw || raw.toUpperCase() === 'SHA1') return 'sha1';
  if (raw.toUpperCase() === 'SHA256') return 'sha256';
  if (raw.toUpperCase() === 'SHA512') return 'sha512';
  throw new OtpauthParseError('UNKNOWN_ALGORITHM', `Алгоритм не поддерживается: ${raw}`);
}

/**
 * Разбор otpauth:// URI (Google Authenticator и совместимые).
 */
export function parseOtpauthUri(uri: string): ParsedOtpauth {
  const trimmed = uri.trim();
  if (!trimmed.toLowerCase().startsWith('otpauth://')) {
    throw new OtpauthParseError('INVALID_SCHEME', 'Ожидался otpauth://');
  }

  let url: URL;
  try {
    url = new URL(trimmed);
  } catch {
    throw new OtpauthParseError('INVALID_URI', 'Некорректная ссылка');
  }

  const host = url.hostname.toLowerCase();
  if (host !== 'totp' && host !== 'hotp') {
    throw new OtpauthParseError('INVALID_SCHEME', 'Неизвестный тип OTP');
  }
  if (host === 'hotp') {
    throw new OtpauthParseError('UNSUPPORTED_TYPE', 'HOTP пока не поддерживается');
  }

  const secretParam = url.searchParams.get('secret');
  if (!secretParam) {
    throw new OtpauthParseError('MISSING_SECRET', 'В QR нет секрета');
  }

  const secret = normalizeBase32(secretParam);

  const pathLabel = decodeURIComponent(url.pathname.replace(/^\//, ''));
  const issuerParam = url.searchParams.get('issuer');
  let issuer = issuerParam ? decodeURIComponent(issuerParam) : undefined;
  let accountName = pathLabel;

  const colonIdx = pathLabel.indexOf(':');
  if (colonIdx > 0) {
    const pathIssuer = pathLabel.slice(0, colonIdx);
    accountName = pathLabel.slice(colonIdx + 1);
    if (!issuer) issuer = pathIssuer;
  }

  if (!accountName) {
    accountName = issuer ?? 'Аккаунт';
  }

  const digitsRaw = url.searchParams.get('digits');
  const digits = digitsRaw ? parseInt(digitsRaw, 10) : 6;
  if (digits !== 6 && digits !== 8) {
    throw new OtpauthParseError('INVALID_URI', 'Поддерживаются только 6 или 8 цифр');
  }

  const periodRaw = url.searchParams.get('period');
  const period = periodRaw ? parseInt(periodRaw, 10) : 30;
  if (!Number.isFinite(period) || period < 1 || period > 120) {
    throw new OtpauthParseError('INVALID_URI', 'Некорректный период TOTP');
  }

  const algorithm = mapAlgorithm(url.searchParams.get('algorithm'));

  return {
    type: 'totp',
    secret,
    issuer,
    accountName,
    algorithm,
    digits: digits as 6 | 8,
    period,
  };
}
