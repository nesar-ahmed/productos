import { fileURLToPath } from 'node:url';

/**
 * Path to the API .env file. Works from both src/ and dist/ because
 * both nest under apps/api at the same depth.
 */
export const apiEnvFilePath = fileURLToPath(new URL('../../.env', import.meta.url));
