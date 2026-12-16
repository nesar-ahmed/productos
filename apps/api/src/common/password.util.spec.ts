import { describe, expect, it } from 'vitest';
import { hashPassword, verifyPassword } from './password.util.js';

describe('password utilities', () => {
  it('hashes a password and verifies the original value', async () => {
    const hash = await hashPassword('StrongPass123!');

    expect(hash).not.toContain('StrongPass123!');
    expect(hash.startsWith('scrypt$')).toBe(true);
    await expect(verifyPassword('StrongPass123!', hash)).resolves.toBe(true);
  });

  it('rejects an incorrect password and malformed hashes', async () => {
    const hash = await hashPassword('StrongPass123!');

    await expect(verifyPassword('WrongPass123!', hash)).resolves.toBe(false);
    await expect(verifyPassword('StrongPass123!', 'not-a-valid-hash')).resolves.toBe(false);
  });
});
