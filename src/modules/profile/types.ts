import type { Language } from "@/i18n";

export type Theme = "dark" | "light";

export interface Profile {
  name: string;
  dob: string | null; // ISO YYYY-MM-DD
  avatarUrl: string | null;
  language: Language;
  currency: string; // e.g. HTG, USD, EUR
  timezone: string; // IANA, e.g. America/Port-au-Prince
  theme: Theme;
}

export const DEFAULT_PROFILE: Profile = {
  name: "",
  dob: null,
  avatarUrl: null,
  language: "ht",
  currency: "HTG",
  timezone:
    typeof Intl !== "undefined"
      ? (Intl.DateTimeFormat().resolvedOptions().timeZone ??
        "America/Port-au-Prince")
      : "America/Port-au-Prince",
  theme: "dark",
};

export function computeAge(dob: string | null): number | null {
  if (!dob) return null;
  const d = new Date(dob);
  if (Number.isNaN(d.getTime())) return null;
  const now = new Date();
  let age = now.getFullYear() - d.getFullYear();
  const m = now.getMonth() - d.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < d.getDate())) age--;
  return age >= 0 ? age : null;
}
