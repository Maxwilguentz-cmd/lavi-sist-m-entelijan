import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { DEFAULT_PROFILE, type Profile } from "./types";
import { profileRepository } from "./repository";

type ProfileContextValue = {
  profile: Profile;
  ready: boolean;
  update: (patch: Partial<Profile>) => Promise<void>;
  reset: () => Promise<void>;
};

const ProfileContext = createContext<ProfileContextValue | null>(null);

export function ProfileProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<Profile>(DEFAULT_PROFILE);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let alive = true;
    profileRepository.load().then((p) => {
      if (!alive) return;
      setProfile(p);
      setReady(true);
    });
    return () => {
      alive = false;
    };
  }, []);

  // Apply theme class to <html> whenever it changes.
  useEffect(() => {
    if (typeof document === "undefined") return;
    const root = document.documentElement;
    root.classList.toggle("dark", profile.theme === "dark");
    root.classList.toggle("light", profile.theme === "light");
  }, [profile.theme]);

  const update = useCallback(async (patch: Partial<Profile>) => {
    setProfile((prev) => {
      const next = { ...prev, ...patch };
      void profileRepository.save(next);
      return next;
    });
  }, []);

  const reset = useCallback(async () => {
    await profileRepository.save(DEFAULT_PROFILE);
    setProfile(DEFAULT_PROFILE);
  }, []);

  const value = useMemo(
    () => ({ profile, ready, update, reset }),
    [profile, ready, update, reset],
  );

  return (
    <ProfileContext.Provider value={value}>{children}</ProfileContext.Provider>
  );
}

export function useProfile() {
  const ctx = useContext(ProfileContext);
  if (!ctx) throw new Error("useProfile must be used within ProfileProvider");
  return ctx;
}
