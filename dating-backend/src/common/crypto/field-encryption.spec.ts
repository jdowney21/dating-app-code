import {
  decryptField,
  encryptField,
  resetEncryptionKeyCache,
} from './field-encryption';

describe('field encryption', () => {
  afterEach(() => {
    delete process.env.APP_ENCRYPTION_KEY;
    resetEncryptionKeyCache();
  });

  it('round-trips and never stores plaintext', () => {
    const ct = encryptField('a private reflection', 'aad-1');
    expect(ct).not.toContain('private');
    expect(decryptField(ct, 'aad-1')).toBe('a private reflection');
  });

  it('uses a fresh IV each time', () => {
    expect(encryptField('same', 'x')).not.toBe(encryptField('same', 'x'));
  });

  it('rejects ciphertext moved to another user/question (AAD mismatch)', () => {
    const ct = encryptField('secret', 'readiness:userA:q1');
    expect(() => decryptField(ct, 'readiness:userB:q1')).toThrow();
  });

  it('rejects tampered ciphertext', () => {
    const ct = encryptField('secret', 'a');
    const raw = Buffer.from(ct.slice(3), 'base64');
    raw[raw.length - 1] ^= 1;
    expect(() => decryptField('v1:' + raw.toString('base64'), 'a')).toThrow();
  });

  it('refuses to run without a key in production', () => {
    const prev = process.env.NODE_ENV;
    process.env.NODE_ENV = 'production';
    resetEncryptionKeyCache();
    expect(() => encryptField('x', 'a')).toThrow(/APP_ENCRYPTION_KEY/);
    process.env.NODE_ENV = prev;
  });
});
