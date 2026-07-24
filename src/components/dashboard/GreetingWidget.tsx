import { useEffect, useState } from "react";
import { useProfile } from "@/modules/profile/context";
import { useT } from "@/i18n";
import { useHydrated } from "@/lib/hydrated";

function greetingKey(h: number): "morning" | "afternoon" | "evening" | "night" {
  if (h < 5) return "night";
  if (h < 12) return "morning";
  if (h < 18) return "afternoon";
  if (h < 22) return "evening";
  return "night";
}

export function GreetingWidget() {
  const { profile } = useProfile();
  const t = useT();
  const hydrated = useHydrated();
  const [hour, setHour] = useState<number | null>(null);

  useEffect(() => {
    setHour(new Date().getHours());
  }, []);

  const g = hour === null ? t.greeting.morning : t.greeting[greetingKey(hour)];
  const name = profile.name?.trim();

  return (
    <div className="surface-card relative overflow-hidden p-6 md:p-8 bg-[image:var(--gradient-hero)] border-primary/15">
      <div className="absolute -top-24 -right-24 h-64 w-64 rounded-full bg-primary/20 blur-3xl" />
      <div className="relative">
        <div className="text-xs uppercase tracking-[0.2em] text-primary/80 mb-2">
          {t.lifeCenter.subtitle}
        </div>
        <h1 className="font-display text-3xl md:text-4xl font-semibold tracking-tight">
          {hydrated ? (
            <>
              {g}
              {name ? (
                <>
                  , <span className="text-gradient-primary">{name}</span>
                </>
              ) : null}
              <span className="text-primary"> 👋</span>
            </>
          ) : (
            "\u00a0"
          )}
        </h1>
        <p className="mt-3 max-w-xl text-sm text-foreground/70">
          {name ? t.briefing.welcome : t.briefing.setup}
        </p>
      </div>
    </div>
  );
}
