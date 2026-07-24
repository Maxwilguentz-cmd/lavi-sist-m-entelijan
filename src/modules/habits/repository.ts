import { getCollection } from "@/data";
import type { Habit, HabitCompletion } from "./types";
export const habitsRepository = getCollection<Habit>("module:habits");
export const habitCompletionsRepository = getCollection<HabitCompletion>(
  "module:habit-completions",
);
