import { createGuardrails } from '@otplib/core';
import { generateSync } from 'otplib';

import type { TotpAlgorithm } from '../otpauth-parse/parseOtpauthUri';

/** По умолчанию otplib требует 16 байт; реальные otpauth-секреты часто 10 байт (80 бит) и короче. */
const TOTP_GUARDRAILS = createGuardrails({ MIN_SECRET_BYTES: 5 });

export type TotpParams = {
  secretBase32: string;
  period: number;
  digits: 6 | 8;
  algorithm: TotpAlgorithm;
};

export function generateTotpCode(params: TotpParams): string {
  const secret = params.secretBase32.replace(/\s+/g, '');
  return generateSync({
    secret,
    period: params.period,
    digits: params.digits,
    algorithm: params.algorithm,
    guardrails: TOTP_GUARDRAILS,
  });
}
