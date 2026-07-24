import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Widget({
  title,
  icon,
  action,
  className,
  children,
  tone = "default",
}: {
  title: string;
  icon?: ReactNode;
  action?: ReactNode;
  className?: string;
  children: ReactNode;
  tone?: "default" | "primary";
}) {
  return (
    <section
      className={cn(
        "surface-card p-5 flex flex-col gap-4 relative overflow-hidden",
        tone === "primary" &&
          "bg-[image:var(--gradient-hero)] border-primary/20",
        className,
      )}
    >
      <header className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0">
          {icon && (
            <span className="text-primary shrink-0 [&_svg]:h-4 [&_svg]:w-4">
              {icon}
            </span>
          )}
          <h3 className="text-sm font-medium tracking-tight text-foreground/90 truncate">
            {title}
          </h3>
        </div>
        {action}
      </header>
      <div className="flex-1 text-sm text-foreground/80">{children}</div>
    </section>
  );
}

export function WidgetPlaceholder({ label }: { label: string }) {
  return (
    <div className="rounded-lg border border-dashed border-border/60 bg-surface/40 px-3 py-6 text-center text-xs text-muted-foreground">
      {label}
    </div>
  );
}
