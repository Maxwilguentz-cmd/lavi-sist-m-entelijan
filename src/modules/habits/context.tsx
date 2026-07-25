import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  habitCompletionsRepository,
  habitStatsRepository,
  habitsRepository,
} from "./repository";
import {
  BADGE_THRESHOLDS,
  type Habit,
  type HabitBadge,
  type HabitCompletion,
  type HabitStat,
} from "./types";
import { createId } from "@/core/models/ids";
import { nowISO } from "@/core/models/common";
import { useOSLife } from "@/core/store/context";
import { oslifeBus } from "@/core/events/bus";
import type { EntityId } from "@/core/models/ids";

type HabitsContextValue = {
  habits: Habit[];
  completions: HabitCompletion[];
  stats: Record<string, HabitStat>;
  ready: boolean;
  create: (input: Partial<Habit> & { name: string }) => Promise<Habit>;
  update: (id: string, patch: Partial<Habit>) => Promise<Habit | null>;
  remove: (id: string) => Promise<void>;
  toggleCompletion: (habitId: string, dateISO?: string) => Promise<void>;
  isCompletedOn: (habitId: string, dateISO: string) => boolean;
};

const HabitsContext = createContext<HabitsContextValue | null>(null);

function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

function daysBetween(a: string, b: string): number {
  const da = new Date(a + "T00:00:00").getTime();
  const db = new Date(b + "T00:00:00").getTime();
  return Math.round((db - da) / 86_400_000);
}

function emptyStat(habitId: string): HabitStat {
  return {
    id: habitId as EntityId,
    habitId: habitId as EntityId,
    xp: 0,
    totalCompletions: 0,
    currentStreak: 0,
    longestStreak: 0,
    lastCompletedOn: null,
    badges: [],
  };
}

export function HabitsProvider({ children }: { children: ReactNode }) {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [completions, setCompletions] = useState<HabitCompletion[]>([]);
  const [stats, setStats] = useState<Record<string, HabitStat>>({});
  const [ready, setReady] = useState(false);
  const { logActivity, contributeScore } = useOSLife();

  useEffect(() => {
    let alive = true;
    Promise.all([
      habitsRepository.list(),
      habitCompletionsRepository.list(),
      habitStatsRepository.list(),
    ])
      .then(([h, c, s]) => {
        if (!alive) return;
        setHabits(h);
        setCompletions(c);
        const sMap: Record<string, HabitStat> = {};
        for (const st of s) sMap[st.habitId] = st;
        setStats(sMap);
        setReady(true);
      })
      .catch((err) => console.error("[habits] hydrate failed", err));
    return () => {
      alive = false;
    };
  }, []);

  const create = useCallback<HabitsContextValue["create"]>(async (input) => {
    const now = nowISO();
    const habit: Habit = {
      id: createId("hbt"),
      name: input.name,
      description: input.description,
      cadence: input.cadence ?? { frequency: "daily" },
      target: input.target,
      color: input.color,
      category: input.category,
      reminderAt: input.reminderAt ?? null,
      linkedGoalId: input.linkedGoalId ?? null,
      xpPerCompletion: input.xpPerCompletion ?? 10,
      createdAt: now,
      updatedAt: now,
    };
    await habitsRepository.put(habit);
    setHabits((prev) => [habit, ...prev]);
    return habit;
  }, []);

  const update = useCallback<HabitsContextValue["update"]>(
    async (id, patch) => {
      let out: Habit | null = null;
      setHabits((prev) => {
        const next = prev.map((h) => {
          if (h.id !== id) return h;
          out = { ...h, ...patch, updatedAt: nowISO() };
          return out;
        });
        return next;
      });
      if (out) await habitsRepository.put(out);
      return out;
    },
    [],
  );

  const remove = useCallback(async (id: string) => {
    await habitsRepository.remove(id);
    setHabits((prev) => prev.filter((h) => h.id !== id));
  }, []);

  const isCompletedOn = useCallback(
    (habitId: string, dateISO: string) =>
      completions.some((c) => c.habitId === habitId && c.date === dateISO),
    [completions],
  );

  const toggleCompletion = useCallback<HabitsContextValue["toggleCompletion"]>(
    async (habitId, dateISO) => {
      const date = dateISO ?? todayISO();
      const habit = habits.find((h) => h.id === habitId);
      if (!habit) return;

      const existing = completions.find(
        (c) => c.habitId === habitId && c.date === date,
      );
      if (existing) {
        await habitCompletionsRepository.remove(existing.id);
        setCompletions((prev) => prev.filter((c) => c.id !== existing.id));
        return;
      }

      const completion: HabitCompletion = {
        id: createId("hcm") as EntityId,
        habitId: habit.id,
        date,
        count: 1,
      };
      await habitCompletionsRepository.put(completion);
      setCompletions((prev) => [...prev, completion]);

      const prev = stats[habitId] ?? emptyStat(habitId);
      let currentStreak = prev.currentStreak;
      if (!prev.lastCompletedOn) currentStreak = 1;
      else {
        const gap = daysBetween(prev.lastCompletedOn, date);
        if (gap === 0) currentStreak = prev.currentStreak;
        else if (gap === 1) currentStreak = prev.currentStreak + 1;
        else currentStreak = 1;
      }
      const totalCompletions = prev.totalCompletions + 1;
      const xp = prev.xp + (habit.xpPerCompletion ?? 10);
      const longestStreak = Math.max(prev.longestStreak, currentStreak);
      const badges: HabitBadge[] = [...prev.badges];
      for (const b of BADGE_THRESHOLDS) {
        if (
          totalCompletions >= b.at &&
          !badges.some((x) => x.tier === b.tier)
        ) {
          badges.push({ tier: b.tier, threshold: b.at, awardedAt: nowISO() });
        }
      }
      const nextStat: HabitStat = {
        id: habit.id,
        habitId: habit.id,
        xp,
        totalCompletions,
        currentStreak,
        longestStreak,
        lastCompletedOn: date,
        badges,
      };
      await habitStatsRepository.put(nextStat);
      setStats((s) => ({ ...s, [habitId]: nextStat }));

      await logActivity({
        moduleId: "habits",
        type: "habit.completed",
        title: habit.name,
        meta: { habitId: habit.id, streak: currentStreak, xp },
      });
      await contributeScore({
        moduleId: "habits",
        category: "discipline",
        value: Math.min(100, 40 + currentStreak * 5),
        weight: 1,
      });
      oslifeBus.emit("habit.completed", {
        habitId: habit.id,
        date,
        streak: currentStreak,
        xp,
      });
    },
    [habits, completions, stats, logActivity, contributeScore],
  );

  const value = useMemo<HabitsContextValue>(
    () => ({
      habits,
      completions,
      stats,
      ready,
      create,
      update,
      remove,
      toggleCompletion,
      isCompletedOn,
    }),
    [
      habits,
      completions,
      stats,
      ready,
      create,
      update,
      remove,
      toggleCompletion,
      isCompletedOn,
    ],
  );

  return (
    <HabitsContext.Provider value={value}>{children}</HabitsContext.Provider>
  );
}

export function useHabits(): HabitsContextValue {
  const ctx = useContext(HabitsContext);
  if (!ctx) throw new Error("useHabits must be used within HabitsProvider");
  return ctx;
}
