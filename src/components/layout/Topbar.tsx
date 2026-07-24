import { Bell, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { useProfile } from "@/modules/profile/context";
import { useLang, useT } from "@/i18n";
import { useHydrated } from "@/lib/hydrated";
import { useNotifications } from "@/core/notifications/hooks";

function formatDate(d: Date, lang: string) {
  try {
    return new Intl.DateTimeFormat(
      lang === "ht" ? "fr-HT" : lang === "fr" ? "fr-FR" : "en-US",
      { weekday: "long", day: "numeric", month: "long", year: "numeric" },
    ).format(d);
  } catch {
    return d.toDateString();
  }
}

export function Topbar() {
  const { profile } = useProfile();
  const lang = useLang();
  const t = useT();
  const hydrated = useHydrated();
  const { unreadCount } = useNotifications();
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(id);
  }, []);

  const initials =
    (profile.name || "").trim().slice(0, 1).toUpperCase() || "•";

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-border bg-background/80 px-4 md:px-6 backdrop-blur">
      <div className="min-w-0">
        <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
          {t.app.tagline}
        </div>
        <div className="truncate text-sm font-medium text-foreground/90">
          {hydrated && now ? formatDate(now, lang) : "\u00a0"}
        </div>
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          className="hidden sm:inline-flex items-center gap-2 rounded-full border border-border bg-surface/60 px-3 py-1.5 text-xs text-foreground/80 hover:text-foreground transition-colors"
        >
          <Sparkles className="h-3.5 w-3.5 text-primary" />
          {t.nav.coach}
        </button>
        <button
          type="button"
          className="relative rounded-full border border-border bg-surface/60 p-2 text-foreground/70 hover:text-foreground transition-colors"
          aria-label="Notifications"
        >
          <Bell className="h-4 w-4" />
          {unreadCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-primary text-primary-foreground text-[10px] font-medium grid place-items-center">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          )}
        </button>
        <div className="flex items-center gap-2 rounded-full border border-border bg-surface/60 pl-1 pr-3 py-1">
          <div className="h-7 w-7 rounded-full bg-[image:var(--gradient-primary)] text-primary-foreground font-medium text-xs grid place-items-center overflow-hidden">
            {profile.avatarUrl ? (
              <img
                src={profile.avatarUrl}
                alt=""
                className="h-full w-full object-cover"
              />
            ) : (
              initials
            )}
          </div>
          <span className="text-xs text-foreground/80 truncate max-w-[100px]">
            {profile.name || "OSLIFE"}
          </span>
        </div>
      </div>
    </header>
  );
}
