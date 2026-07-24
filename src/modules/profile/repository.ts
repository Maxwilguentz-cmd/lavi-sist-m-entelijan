import { createKeyValueRepository } from "@/data/local/localAdapter";
import { DEFAULT_PROFILE, type Profile } from "./types";

const kv = createKeyValueRepository("profile");
const KEY = "current";

export const profileRepository = {
  async load(): Promise<Profile> {
    const p = await kv.get<Profile>(KEY);
    return { ...DEFAULT_PROFILE, ...(p ?? {}) };
  },
  async save(profile: Profile): Promise<Profile> {
    await kv.set(KEY, profile);
    return profile;
  },
};
