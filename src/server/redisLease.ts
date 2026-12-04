import { randomUUID } from 'node:crypto';
import { redis } from '@devvit/redis';

interface LeaseTransaction {
  unwatch(): Promise<unknown>;
  multi(): Promise<unknown>;
  del(...keys: string[]): Promise<unknown>;
  exec(): Promise<unknown[] | null>;
}

interface LeaseRedisClient {
  get(key: string): Promise<string | undefined>;
  set(
    key: string,
    value: string,
    options?: { nx?: boolean; expiration?: Date },
  ): Promise<string>;
  watch(...keys: string[]): Promise<LeaseTransaction>;
}

export interface RedisLease {
  release: () => Promise<void>;
}

/**
 * Acquire a lease with Redis SET NX and an expiry. SET NX is atomic, so two
 * workers cannot acquire the same lease simultaneously.
 */
export async function acquireLeaseWithClient(
  client: LeaseRedisClient,
  key: string,
  ttlSeconds: number,
  token: string,
): Promise<RedisLease | null> {
  const result = await client.set(key, token, {
    nx: true,
    expiration: new Date(Date.now() + ttlSeconds * 1000),
  });

  if (result !== 'OK') return null;

  return {
    release: async () => {
      // Watch the key so a lease reacquired by another worker is not deleted.
      const transaction = await client.watch(key);
      const owner = await client.get(key);

      if (owner !== token) {
        await transaction.unwatch();
        return;
      }

      await transaction.multi();
      await transaction.del(key);
      await transaction.exec();
    },
  };
}

export function acquireRedisLease(
  key: string,
  ttlSeconds = 30,
): Promise<RedisLease | null> {
  return acquireLeaseWithClient(redis, key, ttlSeconds, randomUUID());
}
