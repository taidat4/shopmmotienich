// Simple TOTP implementation without external library
import crypto from 'crypto';

// Base32 decode
function base32Decode(encoded: string): Buffer {
  const base32chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  let bits = 0;
  let value = 0;
  let index = 0;
  const output: number[] = [];

  // Normalize input: remove spaces, padding, uppercase
  const normalized = encoded.replace(/\s/g, '').replace(/=/g, '').toUpperCase();

  for (let i = 0; i < normalized.length; i++) {
    const char = normalized.charAt(i);
    const charIndex = base32chars.indexOf(char);
    
    if (charIndex === -1) {
      // Invalid character, skip
      continue;
    }
    
    value = (value << 5) | charIndex;
    bits += 5;
    
    if (bits >= 8) {
      output[index++] = (value >>> (bits - 8)) & 255;
      bits -= 8;
    }
  }

  // Handle remaining bits if any
  if (bits > 0) {
    output[index++] = (value << (8 - bits)) & 255;
  }

  return Buffer.from(output);
}

// Generate TOTP
export function generateTOTP(secret: string, timeStep: number = 30): string {
  const time = Math.floor(Date.now() / 1000 / timeStep);
  const timeBuffer = Buffer.allocUnsafe(8);
  timeBuffer.writeUInt32BE(time, 4);

  const key = base32Decode(secret);
  const hmac = crypto.createHmac('sha1', key);
  hmac.update(timeBuffer);
  const hash = hmac.digest();

  const offset = hash[hash.length - 1] & 0xf;
  const code =
    ((hash[offset] & 0x7f) << 24) |
    ((hash[offset + 1] & 0xff) << 16) |
    ((hash[offset + 2] & 0xff) << 8) |
    (hash[offset + 3] & 0xff);

  const otp = (code % 1000000).toString().padStart(6, '0');
  return otp;
}

// Verify TOTP
export function verifyTOTP(token: string, secret: string, window: number = 2): boolean {
  // Normalize token (remove spaces, ensure 6 digits)
  const normalizedToken = token.replace(/\s/g, '').trim();
  if (normalizedToken.length !== 6 || !/^\d{6}$/.test(normalizedToken)) {
    return false;
  }

  // Normalize secret (remove spaces, uppercase)
  const normalizedSecret = secret.replace(/\s/g, '').toUpperCase().trim();
  if (!normalizedSecret) {
    return false;
  }

  const timeStep = 30;
  const currentTime = Math.floor(Date.now() / 1000 / timeStep);

  // Check current time step and adjacent time steps (for clock skew)
  // Window = 2 means we check 2 steps before, current, and 2 steps after (total 5 time windows)
  for (let i = -window; i <= window; i++) {
    try {
      const time = currentTime + i;
      const timeBuffer = Buffer.allocUnsafe(8);
      timeBuffer.writeUInt32BE(time, 4);

      const key = base32Decode(normalizedSecret);
      if (key.length === 0) {
        continue; // Skip if decode fails
      }

      const hmac = crypto.createHmac('sha1', key);
      hmac.update(timeBuffer);
      const hash = hmac.digest();

      const offset = hash[hash.length - 1] & 0xf;
      const code =
        ((hash[offset] & 0x7f) << 24) |
        ((hash[offset + 1] & 0xff) << 16) |
        ((hash[offset + 2] & 0xff) << 8) |
        (hash[offset + 3] & 0xff);

      const otp = (code % 1000000).toString().padStart(6, '0');
      if (otp === normalizedToken) {
        return true;
      }
    } catch (error) {
      // Continue to next time window if this one fails
      continue;
    }
  }

  return false;
}

// Generate random secret key (base32)
export function generateSecret(length: number = 16): string {
  const base32chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  let secret = '';
  const randomBytes = crypto.randomBytes(length);
  for (let i = 0; i < length; i++) {
    secret += base32chars[randomBytes[i] % base32chars.length];
  }
  return secret;
}


