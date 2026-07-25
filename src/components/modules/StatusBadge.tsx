import { cn } from "@/lib/utils";
import { useT } from "@/i18n";
import type { TaskStatus } from "@/modules/tasks/types";

const CLASSES: Record<TaskStatus, string> = {
  inbox: "bg-muted text-muted-foreground",
  planned: "bg-blue-500/15 text-blue-400",
  in_progress: "bg-primary/15 text-primary",
  done: "bg-emerald-500/15 text-emerald-400",
  archived: "bg-muted text-muted-foreground/70",
};

export function StatusBadge({ status }: { status: TaskStatus }) {
  const t = useT();
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2 py-0.5 text-[10px] uppercase tracking-wide",
        CLASSES[status],
      )}
    >
      {t.tasks.status[status]}
    </span>
  );
}
