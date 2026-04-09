import { parseOtpauthUri } from '../parseOtpauthUri';
import { OtpauthParseError } from '../errors';

describe('parseOtpauthUri', () => {
  it('parses standard Google-style URI', () => {
    const r = parseOtpauthUri(
      'otpauth://totp/GitHub:user@example.com?secret=JBSWY3DPEHPK3PXP&issuer=GitHub'
    );
    expect(r.type).toBe('totp');
    expect(r.secret).toBe('JBSWY3DPEHPK3PXP');
    expect(r.issuer).toBe('GitHub');
    expect(r.accountName).toBe('user@example.com');
    expect(r.digits).toBe(6);
    expect(r.period).toBe(30);
    expect(r.algorithm).toBe('sha1');
  });

  it('parses SHA256', () => {
    const r = parseOtpauthUri(
      'otpauth://totp/Test?secret=ABCDEFGHIJKLMNOP&algorithm=SHA256&digits=8&period=60'
    );
    expect(r.algorithm).toBe('sha256');
    expect(r.digits).toBe(8);
    expect(r.period).toBe(60);
  });

  it('rejects hotp', () => {
    expect(() =>
      parseOtpauthUri('otpauth://hotp/Label?secret=JBSWY3DPEHPK3PXP')
    ).toThrow(OtpauthParseError);
  });

  it('rejects missing secret', () => {
    expect(() => parseOtpauthUri('otpauth://totp/Label')).toThrow(OtpauthParseError);
  });
});
