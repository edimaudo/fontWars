import { randomUUID } from 'node:crypto';
import { redis } from '@devvit/redis';
import { readTransactionString } from './redisTransactionValue';

/**
 * The Devvit transaction client queues writes after MULTI. Its read methods
 * are documented to return Redis values at runtime, although the current SDK
 * declaration models them as TxClientLike. Promise<unknown> accurately
 * describes the boundary without lying about the result type.
 */
interface LeaseTransaction {
  get(key: string): Promise<unknown>;
  unwatch(): Promise<unknown>;
  multi(): Promise<unknown>;
  set(key: string, value: string): Promise<unknown>;
  expire(key: string, seconds: number): Promise<unknown>;
  exec(): Promise<unknown[] | null>;
  del(...keys: string[]): Promise<unknown>;
}

interface LeaseRedisClient {
  watch(...keys: string[]): Promise<LeaseTransaction>;
}

export interface RedisLease {
  release: () => Promise<void>;
}

/**
 * Acquire a token-owned lease with WATCH/MULTI/EXEC. The lease value and TTL
 * are committed together. A worker can only release the lease if it still
 * owns the token, so an expired/reacquired lease cannot be deleted by its
 * previous owner.
 */
export async function acquireLeaseWithClient(
  client: LeaseRedisClient,
  key: string,
  ttlSeconds: number,
  token: string,
): Promise<RedisLease | null> {
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const transaction = await client.watch(key);
    const current = await readTransactionString(transaction.get(key), 'GET');
    if (current) {
      await transaction.unwatch();
      return null;
    }

    await transaction.multi();
    await transaction.set(key, token);
    await transaction.expire(key, ttlSeconds);
    const committed = await transaction.exec();
    if (committed === null) continue;

    return {
      release: async () => {
        const releaseTransaction = await client.watch(key);
        const owner = await readTransactionString(releaseTransaction.get(key), 'GET');
        if (owner !== token) {
          await releaseTransaction.unwatch();
          return;
        }
        await releaseTransaction.multi();
        await releaseTransaction.del(key);
        await releaseTransaction.exec();
      },
    };
  }
  return null;
}

export function acquireRedisLease(key: string, ttlSeconds = 30): Promise<RedisLease | null> {
  return acquireLeaseWithClient(redis, key, ttlSeconds, randomUUID());
}
