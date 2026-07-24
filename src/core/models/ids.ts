export type EntityId = string & { readonly __brand: "EntityId" };

export function createId(prefix = "id"): EntityId {
  const rand =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : Math.random().toString(36).slice(2) + Date.now().toString(36);
  return `${prefix}_${rand}` as EntityId;
}
