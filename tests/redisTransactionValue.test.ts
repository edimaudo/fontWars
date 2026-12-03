import { describe, expect, it } from 'vitest';
import { readTransactionString } from '../src/server/redisTransactionValue';

describe('Devvit WATCH transaction read boundary', () => {
  it('accepts a string value', async () => {
    await expect(readTransactionString(Promise.resolve('stored-value'), 'GET')).resolves.toBe('stored-value');
  });

  it('preserves an empty-key result', async () => {
    await expect(readTransactionString(Promise.resolve(undefined), 'HGET')).resolves.toBeUndefined();
    await expect(readTransactionString(Promise.resolve(null), 'GET')).resolves.toBeNull();
  });

  it('rejects unexpected non-string results instead of silently coercing them', async () => {
    await expect(readTransactionString(Promise.resolve(12), 'GET')).rejects.toThrow('Unexpected GET value');
  });
});
