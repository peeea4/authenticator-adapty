const cache = new Map<string, string>();

export const secretsCache = {
  get(accountId: string): string | undefined {
    return cache.get(accountId);
  },
  set(accountId: string, secret: string): void {
    cache.set(accountId, secret);
  },
  clear(): void {
    cache.clear();
  },
  prime(entries: { id: string; secret: string }[]): void {
    for (const e of entries) {
      cache.set(e.id, e.secret);
    }
  },
};
