export type OtpauthErrorCode =
  | 'INVALID_SCHEME'
  | 'MISSING_SECRET'
  | 'UNSUPPORTED_TYPE'
  | 'INVALID_BASE32'
  | 'UNKNOWN_ALGORITHM'
  | 'INVALID_URI';

export class OtpauthParseError extends Error {
  constructor(
    public readonly code: OtpauthErrorCode,
    message: string
  ) {
    super(message);
    this.name = 'OtpauthParseError';
  }
}
