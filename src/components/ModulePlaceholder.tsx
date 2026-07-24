import type { ReactNode } from "react";
import { useT } from "@/i18n";

export function ModulePlaceholder({
  title,
  icon,
  description,
}: {
  title: string;
  icon?: ReactNode;
  description?: string;
}) {
  const t = useT();
  return (
    <div className="mx-auto max-w-4xl px-4 md:px-6 py-10 md:py-16">
      <div className="surface-card p-8 md:p-12 text-center">
        <div className="mx-auto mb-5 grid h-14 w-14 place-items-center rounded-2xl bg-primary/10 text-primary [&_svg]:h-7 [&_svg]:w-7">
          {icon}
        </div>
        <h1 className="font-display text-2xl md:text-3xl font-semibold tracking-tight">
          {title}
        </h1>
        <p className="mt-3 text-sm text-muted-foreground max-w-md mx-auto">
          {description ?? t.lifeCenter.emptyPlaceholder}
        </p>
        <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs text-primary">
          <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
          {t.common.comingSoon}
        </div>
      </div>
    </div>
  );
}
