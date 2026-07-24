/**
 * Backend-agnostic data factory.
 *
 * Modules import from `@/data`, never from a concrete adapter. Swap the
 * underlying implementation here to move from local storage to Firebase,
 * a REST API, or Lovable Cloud without touching a single module.
 */
import {
  createCollectionRepository,
  createKeyValueRepository,
} from "./local/localAdapter";
import type { CollectionRepository, KeyValueRepository } from "./repository";

export type { CollectionRepository, KeyValueRepository } from "./repository";

export function getCollection<T extends { id: string }>(
  namespace: string,
): CollectionRepository<T> {
  return createCollectionRepository<T>(namespace);
}

export function getKeyValue(namespace: string): KeyValueRepository {
  return createKeyValueRepository(namespace);
}
