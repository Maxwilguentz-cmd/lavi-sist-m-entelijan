import type { CollectionRepository, KeyValueRepository } from "../repository";

/**
 * Local persistence adapter using window.localStorage.
 * SSR-safe: all reads/writes are no-ops when window is absent.
 * A future phase can swap this for IndexedDB or Lovable Cloud without
 * touching module code, as long as the interfaces stay stable.
 */

const STORAGE_PREFIX = "oslife:";

function safeStorage(): Storage | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function createKeyValueRepository(namespace: string): KeyValueRepository {
  const prefix = `${STORAGE_PREFIX}${namespace}:`;
  return {
    async get<T>(key: string) {
      const s = safeStorage();
      if (!s) return null;
      const raw = s.getItem(prefix + key);
      if (!raw) return null;
      try {
        return JSON.parse(raw) as T;
      } catch {
        return null;
      }
    },
    async set<T>(key: string, value: T) {
      const s = safeStorage();
      if (!s) return;
      s.setItem(prefix + key, JSON.stringify(value));
    },
    async remove(key: string) {
      const s = safeStorage();
      if (!s) return;
      s.removeItem(prefix + key);
    },
  };
}

export function createCollectionRepository<T extends { id: string }>(
  namespace: string,
): CollectionRepository<T> {
  const kv = createKeyValueRepository(namespace);
  const INDEX_KEY = "__index__";

  async function readIndex(): Promise<string[]> {
    return (await kv.get<string[]>(INDEX_KEY)) ?? [];
  }
  async function writeIndex(ids: string[]) {
    await kv.set(INDEX_KEY, ids);
  }

  return {
    async list() {
      const ids = await readIndex();
      const items: T[] = [];
      for (const id of ids) {
        const item = await kv.get<T>(id);
        if (item) items.push(item);
      }
      return items;
    },
    async get(id: string) {
      return kv.get<T>(id);
    },
    async put(item: T) {
      await kv.set(item.id, item);
      const ids = await readIndex();
      if (!ids.includes(item.id)) {
        await writeIndex([...ids, item.id]);
      }
      return item;
    },
    async remove(id: string) {
      await kv.remove(id);
      const ids = await readIndex();
      await writeIndex(ids.filter((x) => x !== id));
    },
    async clear() {
      const ids = await readIndex();
      for (const id of ids) await kv.remove(id);
      await kv.remove(INDEX_KEY);
    },
  };
}
