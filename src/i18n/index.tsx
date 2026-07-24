import { createContext, useContext, useMemo, type ReactNode } from "react";
import { ht, type Dictionary } from "./ht";
import { en } from "./en";
import { fr } from "./fr";

export type Language = "ht" | "en" | "fr";

export const DICTIONARIES: Record<Language, Dictionary> = { ht, en, fr };
export const DEFAULT_LANGUAGE: Language = "ht";

type I18nContextValue = {
  lang: Language;
  dict: Dictionary;
};

const I18nContext = createContext<I18nContextValue>({
  lang: DEFAULT_LANGUAGE,
  dict: ht,
});

export function I18nProvider({
  lang,
  children,
}: {
  lang: Language;
  children: ReactNode;
}) {
  const value = useMemo<I18nContextValue>(
    () => ({ lang, dict: DICTIONARIES[lang] ?? ht }),
    [lang],
  );
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useT() {
  return useContext(I18nContext).dict;
}

export function useLang() {
  return useContext(I18nContext).lang;
}
