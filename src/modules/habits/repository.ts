import { getCollection } from "@/data";
import type { Habit, HabitCompletion, HabitStat } from "./types";

export const habitsRepository = getCollection<Habit>("module:habits");
export const habitCompletionsRepository = getCollection<HabitCompletion>(
  "module:habit-completions",
);
export const habitStatsRepository = getCollection<HabitStat>(
  "module:habit-stats",
);
