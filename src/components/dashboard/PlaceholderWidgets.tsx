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

export function TasksTodayWidget() {
  const t = useT();
  return (
    <Widget title={t.lifeCenter.tasksToday} icon={<CheckSquare />}>
      <WidgetPlaceholder label={t.lifeCenter.emptyPlaceholder} />
    </Widget>
  );
}
export function HabitsWidget() {
  const t = useT();
  return (
    <Widget title={t.lifeCenter.habits} icon={<Repeat />}>
      <WidgetPlaceholder label={t.lifeCenter.emptyPlaceholder} />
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
  return (
    <Widget title={t.lifeCenter.goals} icon={<Target />}>
      <WidgetPlaceholder label={t.lifeCenter.emptyPlaceholder} />
    </Widget>
  );
}
export function UpcomingWidget() {
  const t = useT();
  return (
    <Widget title={t.lifeCenter.upcoming} icon={<Calendar />}>
      <WidgetPlaceholder label={t.lifeCenter.emptyPlaceholder} />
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
      <p className="text-sm text-foreground/80">
        {t.briefing.setup}
      </p>
    </Widget>
  );
}
export function RecentActivityWidget() {
  const t = useT();
  return (
    <Widget title={t.lifeCenter.recentActivity} icon={<History />}>
      <WidgetPlaceholder label={t.lifeCenter.emptyPlaceholder} />
    </Widget>
  );
}
