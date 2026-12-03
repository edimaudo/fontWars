/**
 * Devvit 0.15.x currently types WATCH-transaction read methods as returning
 * TxClientLike, even though Redis GET/HGET return a string or an empty value at
 * runtime. Keep that SDK type mismatch at this boundary and validate the
 * actual runtime value before it enters application logic.
 */
export async function readTransactionString(
  pendingRead: Promise<unknown>,
  command: string,
): Promise<string | null | undefined> {
  const value = await pendingRead;
  if (value === null || value === undefined || typeof value === 'string') {
    return value;
  }
  throw new TypeError(`Unexpected ${command} value returned by a Devvit Redis transaction.`);
}
