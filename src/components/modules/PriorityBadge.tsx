import { cn } from "@/lib/utils";
import type { Priority } from "@/core/models/common";
import { useT } from "@/i18n";

const CLASSES: Record<Priority, string> = {
  low: "bg-muted text-muted-foreground border-border",
  medium: "bg-primary/10 text-primary border-primary/30",
  high: "bg-orange-500/15 text-orange-400 border-orange-500/30",
  urgent: "bg-red-500/15 text-red-400 border-red-500/40",
};

export function PriorityBadge({ priority }: { priority?: Priority }) {
  const t = useT();
  if (!priority) return null;
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] uppercase tracking-wide",
        CLASSES[priority],
      )}
    >
      {t.tasks.priority[priority]}
    </span>
  );
}
