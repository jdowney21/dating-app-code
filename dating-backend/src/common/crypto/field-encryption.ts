import {
  createCipheriv,
  createDecipheriv,
  createHash,
  randomBytes,
} from 'crypto';

/**
 * AES-256-GCM encryption for sensitive free-text fields (assessment
 * reflections, goals, check-in notes). Format: "v1:<base64(iv|tag|ciphertext)>".
 *
 * Key: APP_ENCRYPTION_KEY (base64, 32 bytes). In development a fixed dev key is
 * derived so the app runs out of the box; production refuses to start without
 * a real key. Planned upgrade: KMS envelope encryption (see docs).
 */
const PREFIX = 'v1:';
let cachedKey: Buffer | null = null;

function key(): Buffer {
  if (cachedKey) return cachedKey;
  const raw = process.env.APP_ENCRYPTION_KEY;
  if (raw) {
    const k = Buffer.from(raw, 'base64');
    if (k.length !== 32)
      throw new Error('APP_ENCRYPTION_KEY must be 32 bytes, base64-encoded');
    cachedKey = k;
  } else {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('APP_ENCRYPTION_KEY is required in production');
    }
    cachedKey = createHash('sha256')
      .update('flick-dev-only-key-do-not-use-in-production')
      .digest();
  }
  return cachedKey;
}

/** For tests only. */
export function resetEncryptionKeyCache() {
  cachedKey = null;
}

export function encryptField(plaintext: string, aad: string): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', key(), iv);
  cipher.setAAD(Buffer.from(aad));
  const ct = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return PREFIX + Buffer.concat([iv, tag, ct]).toString('base64');
}

export function decryptField(payload: string, aad: string): string {
  if (!payload.startsWith(PREFIX)) throw new Error('Unknown ciphertext format');
  const buf = Buffer.from(payload.slice(PREFIX.length), 'base64');
  const iv = buf.subarray(0, 12);
  const tag = buf.subarray(12, 28);
  const ct = buf.subarray(28);
  const decipher = createDecipheriv('aes-256-gcm', key(), iv);
  decipher.setAAD(Buffer.from(aad));
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(ct), decipher.final()]).toString(
    'utf8',
  );
}

/** Encrypt an optional value; empty/undefined becomes null. */
export function encryptOptional(
  value: string | null | undefined,
  aad: string,
): string | null {
  return value && value.trim() ? encryptField(value.trim(), aad) : null;
}

export function decryptOptional(
  value: string | null | undefined,
  aad: string,
): string | null {
  return value ? decryptField(value, aad) : null;
}
