import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Settings as SettingsIcon, Check } from "lucide-react";
import { useT } from "@/i18n";
import { useProfile } from "@/modules/profile/context";
import { computeAge, type Theme } from "@/modules/profile/types";
import type { Language } from "@/i18n";

export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { title: "Paramèt — OSLIFE" },
      {
        name: "description",
        content:
          "Konfigire pwofil ou, lang, lajan, fizo orè ak preferans OSLIFE ou.",
      },
    ],
  }),
  component: SettingsPage,
});

function SettingsPage() {
  const t = useT();
  const { profile, ready, update } = useProfile();
  const [savedAt, setSavedAt] = useState<number | null>(null);

  useEffect(() => {
    if (savedAt === null) return;
    const id = setTimeout(() => setSavedAt(null), 1500);
    return () => clearTimeout(id);
  }, [savedAt]);

  async function patch<K extends keyof typeof profile>(
    key: K,
    value: (typeof profile)[K],
  ) {
    await update({ [key]: value } as never);
    setSavedAt(Date.now());
  }

  const age = computeAge(profile.dob);

  return (
    <div className="mx-auto max-w-3xl px-4 md:px-6 py-8 space-y-6">
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-primary/10 text-primary">
            <SettingsIcon className="h-5 w-5" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-semibold tracking-tight">
              {t.settings.title}
            </h1>
            <p className="text-xs text-muted-foreground">
              {t.app.name} · Phase 0
            </p>
          </div>
        </div>
        {savedAt !== null && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-success/10 px-3 py-1 text-xs text-success">
            <Check className="h-3.5 w-3.5" />
            {t.settings.saved}
          </span>
        )}
      </header>

      {!ready ? (
        <div className="surface-card p-8 text-sm text-muted-foreground">
          {t.common.loading}
        </div>
      ) : (
        <>
          {/* Profile */}
          <section className="surface-card p-6 space-y-5">
            <h2 className="text-sm font-medium uppercase tracking-[0.18em] text-muted-foreground">
              {t.settings.profile}
            </h2>

            <Field label={t.settings.name}>
              <input
                type="text"
                value={profile.name}
                onChange={(e) => patch("name", e.target.value)}
                placeholder="Wilguentz"
                className="input-base"
              />
            </Field>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label={t.settings.dob}>
                <input
                  type="date"
                  value={profile.dob ?? ""}
                  onChange={(e) => patch("dob", e.target.value || null)}
                  className="input-base"
                />
              </Field>
              <Field label={t.settings.age}>
                <div className="input-base flex items-center text-foreground/80">
                  {age !== null ? `${age} ${t.settings.yearsOld}` : "—"}
                </div>
              </Field>
            </div>

            <Field label={t.settings.avatar}>
              <input
                type="url"
                value={profile.avatarUrl ?? ""}
                onChange={(e) => patch("avatarUrl", e.target.value || null)}
                placeholder="https://…"
                className="input-base"
              />
            </Field>
          </section>

          {/* Preferences */}
          <section className="surface-card p-6 space-y-5">
            <h2 className="text-sm font-medium uppercase tracking-[0.18em] text-muted-foreground">
              {t.settings.preferences}
            </h2>

            <Field label={t.settings.language}>
              <select
                value={profile.language}
                onChange={(e) => patch("language", e.target.value as Language)}
                className="input-base"
              >
                <option value="ht">{t.languages.ht}</option>
                <option value="en">{t.languages.en}</option>
                <option value="fr">{t.languages.fr}</option>
              </select>
            </Field>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label={t.settings.currency}>
                <select
                  value={profile.currency}
                  onChange={(e) => patch("currency", e.target.value)}
                  className="input-base"
                >
                  <option value="HTG">HTG — Goud</option>
                  <option value="USD">USD — Dola</option>
                  <option value="EUR">EUR — Ewo</option>
                  <option value="CAD">CAD</option>
                </select>
              </Field>
              <Field label={t.settings.timezone}>
                <input
                  type="text"
                  value={profile.timezone}
                  onChange={(e) => patch("timezone", e.target.value)}
                  className="input-base"
                />
              </Field>
            </div>

            <Field label={t.settings.theme}>
              <div className="inline-flex rounded-lg border border-border bg-surface p-1">
                {(["dark", "light"] as Theme[]).map((th) => (
                  <button
                    key={th}
                    type="button"
                    onClick={() => patch("theme", th)}
                    className={
                      "px-3 py-1.5 text-xs rounded-md transition-colors " +
                      (profile.theme === th
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:text-foreground")
                    }
                  >
                    {th === "dark" ? t.settings.themeDark : t.settings.themeLight}
                  </button>
                ))}
              </div>
            </Field>
          </section>
        </>
      )}

      <style>{`
        .input-base {
          width: 100%;
          background: var(--color-surface);
          border: 1px solid var(--color-border);
          color: var(--color-foreground);
          border-radius: var(--radius-md);
          padding: 0.55rem 0.75rem;
          font-size: 0.875rem;
          outline: none;
          transition: border-color 0.15s, box-shadow 0.15s;
        }
        .input-base:focus {
          border-color: var(--color-primary);
          box-shadow: 0 0 0 3px var(--color-ring);
        }
      `}</style>
    </div>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block space-y-1.5">
      <span className="text-xs font-medium text-muted-foreground">{label}</span>
      {children}
    </label>
  );
}
