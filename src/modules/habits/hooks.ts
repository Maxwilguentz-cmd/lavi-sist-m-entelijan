import { useMemo } from "react";
import { useHabits } from "./context";

export function useHabitCompletionRate(habitId: string, days = 7): number {
  const { completions } = useHabits();
  return useMemo(() => {
    const now = new Date();
    let hit = 0;
    for (let i = 0; i < days; i++) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const iso = d.toISOString().slice(0, 10);
      if (completions.some((c) => c.habitId === habitId && c.date === iso)) {
        hit++;
      }
    }
    return Math.round((hit / days) * 100);
  }, [completions, habitId, days]);
}
