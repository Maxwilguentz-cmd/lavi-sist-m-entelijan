/**
 * Repository abstraction.
 *
 * Every Life Engine module talks to storage through this interface.
 * Today it is backed by a local (browser) adapter; later phases will swap
 * in a Lovable Cloud adapter without changing module code.
 */

export interface KeyValueRepository {
  get<T>(key: string): Promise<T | null>;
  set<T>(key: string, value: T): Promise<void>;
  remove(key: string): Promise<void>;
}

export interface CollectionRepository<T extends { id: string }> {
  list(): Promise<T[]>;
  get(id: string): Promise<T | null>;
  put(item: T): Promise<T>;
  remove(id: string): Promise<void>;
  clear(): Promise<void>;
}
