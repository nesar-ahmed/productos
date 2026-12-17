import { describe, expect, it } from 'vitest';
import { hashPassword, verifyPassword } from './password.util.js';

const fakeTestPassword = 'fake-test-password';
const wrongTestPassword = 'wrong-test-password';

describe('password utilities', () => {
  it('hashes a password and verifies the original value', async () => {
    const hash = await hashPassword(fakeTestPassword);

    expect(hash).not.toContain(fakeTestPassword);
    expect(hash.startsWith('scrypt$')).toBe(true);
    await expect(verifyPassword(fakeTestPassword, hash)).resolves.toBe(true);
  });

  it('rejects an incorrect password and malformed hashes', async () => {
    const hash = await hashPassword(fakeTestPassword);

    await expect(verifyPassword(wrongTestPassword, hash)).resolves.toBe(false);
    await expect(verifyPassword(fakeTestPassword, 'not-a-valid-hash')).resolves.toBe(false);
  });
});
