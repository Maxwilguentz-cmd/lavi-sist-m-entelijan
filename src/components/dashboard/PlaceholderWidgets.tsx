import {
  CheckSquare,
  Repeat,
  GraduationCap,
  Wallet,
  Wifi,
  Target,
  Calendar,
  Sparkles,
  History,
} from "lucide-react";
import { Widget, WidgetPlaceholder } from "./Widget";
import { useT } from "@/i18n";
import { useActivityFeed } from "@/core/activity/hooks";
import { useTasksDueToday } from "@/modules/tasks/hooks";
import { useHabits } from "@/modules/habits/context";
import { useGoals } from "@/modules/goals/context";
import { useAgenda } from "@/modules/calendar/hooks";
import { ProgressBar } from "@/components/modules/ProgressBar";

export function TasksTodayWidget() {
  const t = useT();
  const list = useTasksDueToday().slice(0, 5);
  return (
    <Widget title={t.lifeCenter.tasksToday} icon={<CheckSquare />}>
      {list.length === 0 ? (
        <WidgetPlaceholder label={t.tasks.empty} />
      ) : (
        <ul className="space-y-1.5 text-xs">
          {list.map((tk) => (
            <li key={tk.id} className="flex items-center justify-between gap-2">
              <span className="truncate">{tk.title}</span>
              {tk.dueDate ? (
                <span className="text-muted-foreground shrink-0">
                  {tk.dueDate}
                </span>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </Widget>
  );
}

export function HabitsWidget() {
  const t = useT();
  const { habits, isCompletedOn } = useHabits();
  const today = new Date().toISOString().slice(0, 10);
  const list = habits.slice(0, 5);
  return (
    <Widget title={t.lifeCenter.habits} icon={<Repeat />}>
      {list.length === 0 ? (
        <WidgetPlaceholder label={t.habits.empty} />
      ) : (
        <ul className="space-y-1.5 text-xs">
          {list.map((h) => (
            <li key={h.id} className="flex items-center justify-between gap-2">
              <span className="truncate">{h.name}</span>
              <span
                className={
                  isCompletedOn(h.id, today)
                    ? "text-emerald-400"
                    : "text-muted-foreground"
                }
              >
                {isCompletedOn(h.id, today) ? "✓" : "○"}
              </span>
            </li>
          ))}
        </ul>
      )}
    </Widget>
  );
}

export function LearningWidget() {
  const t = useT();
  return (
    <Widget title={t.lifeCenter.learning} icon={<GraduationCap />}>
      <WidgetPlaceholder label={t.lifeCenter.emptyPlaceholder} />
    </Widget>
  );
}
export function FinanceWidget() {
  const t = useT();
  return (
    <Widget title={t.lifeCenter.finance} icon={<Wallet />}>
      <WidgetPlaceholder label={t.lifeCenter.emptyPlaceholder} />
    </Widget>
  );
}
export function InternetPlanWidget() {
  const t = useT();
  return (
    <Widget title={t.lifeCenter.internetPlan} icon={<Wifi />}>
      <WidgetPlaceholder label={t.lifeCenter.emptyPlaceholder} />
    </Widget>
  );
}

export function GoalsWidget() {
  const t = useT();
  const { goals } = useGoals();
  const list = goals.slice(0, 3);
  return (
    <Widget title={t.lifeCenter.goals} icon={<Target />}>
      {list.length === 0 ? (
        <WidgetPlaceholder label={t.goals.empty} />
      ) : (
        <ul className="space-y-2 text-xs">
          {list.map((g) => (
            <li key={g.id} className="space-y-1">
              <div className="flex items-center justify-between">
                <span className="truncate">{g.title}</span>
                <span className="text-muted-foreground">{g.progress}%</span>
              </div>
              <ProgressBar value={g.progress} />
            </li>
          ))}
        </ul>
      )}
    </Widget>
  );
}

export function UpcomingWidget() {
  const t = useT();
  const items = useAgenda(5);
  return (
    <Widget title={t.lifeCenter.upcoming} icon={<Calendar />}>
      {items.length === 0 ? (
        <WidgetPlaceholder label={t.calendar.empty} />
      ) : (
        <ul className="space-y-1.5 text-xs">
          {items.map((e) => (
            <li key={e.id} className="flex items-center justify-between gap-2">
              <span className="truncate">{e.title}</span>
              <span className="text-muted-foreground shrink-0">
                {new Date(e.startsAt).toLocaleDateString(undefined, {
                  month: "short",
                  day: "numeric",
                })}
              </span>
            </li>
          ))}
        </ul>
      )}
    </Widget>
  );
}

export function AIBriefingWidget() {
  const t = useT();
  return (
    <Widget
      title={t.lifeCenter.aiBriefing}
      icon={<Sparkles />}
      tone="primary"
    >
      <p className="text-sm text-foreground/80">{t.briefing.setup}</p>
    </Widget>
  );
}
export function RecentActivityWidget() {
  const t = useT();
  const activities = useActivityFeed(5);
  return (
    <Widget title={t.lifeCenter.recentActivity} icon={<History />}>
      {activities.length === 0 ? (
        <WidgetPlaceholder label={t.lifeCenter.emptyPlaceholder} />
      ) : (
        <ul className="space-y-2">
          {activities.map((a) => (
            <li
              key={a.id}
              className="flex items-start justify-between gap-3 text-xs"
            >
              <span className="truncate text-foreground/90">{a.title}</span>
              <time className="shrink-0 text-muted-foreground">
                {new Date(a.at).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </time>
            </li>
          ))}
        </ul>
      )}
    </Widget>
  );
}
