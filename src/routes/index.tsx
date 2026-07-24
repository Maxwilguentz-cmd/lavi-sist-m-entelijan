import { createFileRoute } from "@tanstack/react-router";
import { GreetingWidget } from "@/components/dashboard/GreetingWidget";
import { LifeScoreWidget } from "@/components/dashboard/LifeScoreWidget";
import {
  AIBriefingWidget,
  FinanceWidget,
  GoalsWidget,
  HabitsWidget,
  InternetPlanWidget,
  LearningWidget,
  RecentActivityWidget,
  TasksTodayWidget,
  UpcomingWidget,
} from "@/components/dashboard/PlaceholderWidgets";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Sant Lavi — OSLIFE" },
      {
        name: "description",
        content:
          "Sant Lavi ou: yon gade rapid sou travay, abitid, finans, objektif ak plis toujou.",
      },
    ],
  }),
  component: LifeCenter,
});

function LifeCenter() {
  return (
    <div className="mx-auto max-w-7xl px-4 md:px-6 py-6 md:py-8 space-y-6">
      <GreetingWidget />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5">
        <LifeScoreWidget />
        <AIBriefingWidget />
        <TasksTodayWidget />
        <HabitsWidget />
        <GoalsWidget />
        <LearningWidget />
        <FinanceWidget />
        <InternetPlanWidget />
        <UpcomingWidget />
        <div className="md:col-span-2 lg:col-span-3">
          <RecentActivityWidget />
        </div>
      </div>
    </div>
  );
}
