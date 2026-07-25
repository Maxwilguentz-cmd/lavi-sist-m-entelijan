import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { goalsRepository } from "./repository";
import type { Goal, GoalMilestone } from "./types";
import { createId } from "@/core/models/ids";
import { nowISO } from "@/core/models/common";
import { useOSLife } from "@/core/store/context";
import { oslifeBus } from "@/core/events/bus";

type GoalsContextValue = {
  goals: Goal[];
  ready: boolean;
  create: (input: Partial<Goal> & { title: string }) => Promise<Goal>;
  update: (id: string, patch: Partial<Goal>) => Promise<Goal | null>;
  remove: (id: string) => Promise<void>;
  updateProgress: (id: string, progress: number) => Promise<void>;
  toggleMilestone: (goalId: string, milestoneId: string) => Promise<void>;
};

const GoalsContext = createContext<GoalsContextValue | null>(null);

function computeProgressFromMilestones(m?: GoalMilestone[]): number | null {
  if (!m || m.length === 0) return null;
  return Math.round((m.filter((x) => x.done).length / m.length) * 100);
}

export function GoalsProvider({ children }: { children: ReactNode }) {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [ready, setReady] = useState(false);
  const { logActivity, contributeScore } = useOSLife();
  const goalsRef = useRef<Goal[]>([]);
  goalsRef.current = goals;

  useEffect(() => {
    let alive = true;
    goalsRepository
      .list()
      .then((g) => {
        if (!alive) return;
        setGoals(g);
        setReady(true);
      })
      .catch((err) => console.error("[goals] hydrate failed", err));
    return () => {
      alive = false;
    };
  }, []);

  const persist = useCallback(async (g: Goal) => {
    await goalsRepository.put(g);
    setGoals((prev) => {
      const idx = prev.findIndex((x) => x.id === g.id);
      if (idx === -1) return [g, ...prev];
      const next = prev.slice();
      next[idx] = g;
      return next;
    });
  }, []);

  const create = useCallback<GoalsContextValue["create"]>(async (input) => {
    const now = nowISO();
    const goal: Goal = {
      id: createId("goal"),
      title: input.title,
      description: input.description,
      status: input.status ?? "in_progress",
      progress: input.progress ?? 0,
      horizon: input.horizon ?? "medium",
      priority: input.priority,
      targetDate: input.targetDate ?? null,
      reminderAt: input.reminderAt ?? null,
      milestones: input.milestones ?? [],
      linkedTaskIds: input.linkedTaskIds ?? [],
      linkedHabitIds: input.linkedHabitIds ?? [],
      metric: input.metric,
      tags: input.tags,
      createdAt: now,
      updatedAt: now,
    };
    await persist(goal);
    return goal;
  }, [persist]);

  const update = useCallback<GoalsContextValue["update"]>(
    async (id, patch) => {
      const cur = goalsRef.current.find((g) => g.id === id);
      if (!cur) return null;
      const next: Goal = { ...cur, ...patch, updatedAt: nowISO() };
      await persist(next);
      return next;
    },
    [persist],
  );

  const remove = useCallback(async (id: string) => {
    await goalsRepository.remove(id);
    setGoals((prev) => prev.filter((g) => g.id !== id));
  }, []);

  const updateProgress = useCallback(
    async (id: string, progress: number) => {
      const cur = goalsRef.current.find((g) => g.id === id);
      if (!cur) return;
      const clamped = Math.max(0, Math.min(100, Math.round(progress)));
      const completing = clamped >= 100 && cur.progress < 100;
      const next: Goal = {
        ...cur,
        progress: clamped,
        status: clamped >= 100 ? "done" : cur.status,
        updatedAt: nowISO(),
      };
      await persist(next);
      await logActivity({
        moduleId: "goals",
        type: completing ? "goal.completed" : "goal.progress",
        title: cur.title,
        meta: { goalId: cur.id, progress: clamped },
      });
      await contributeScore({
        moduleId: "goals",
        category: "goals",
        value: clamped,
        weight: 1,
      });
      oslifeBus.emit(completing ? "goal.completed" : "goal.progress", {
        id: cur.id,
        progress: clamped,
      });
    },
    [persist, logActivity, contributeScore],
  );

  const toggleMilestone = useCallback(
    async (goalId: string, milestoneId: string) => {
      const cur = goalsRef.current.find((g) => g.id === goalId);
      if (!cur) return;
      const milestones = (cur.milestones ?? []).map((m) =>
        m.id === milestoneId
          ? {
              ...m,
              done: !m.done,
              completedAt: !m.done ? nowISO() : null,
            }
          : m,
      );
      const computed = computeProgressFromMilestones(milestones);
      const progress = computed ?? cur.progress;
      const next: Goal = {
        ...cur,
        milestones,
        progress,
        status: progress >= 100 ? "done" : cur.status,
        updatedAt: nowISO(),
      };
      await persist(next);
      await logActivity({
        moduleId: "goals",
        type: "goal.progress",
        title: cur.title,
        meta: { goalId: cur.id, progress },
      });
      await contributeScore({
        moduleId: "goals",
        category: "goals",
        value: progress,
        weight: 1,
      });
      oslifeBus.emit(progress >= 100 ? "goal.completed" : "goal.progress", {
        id: cur.id,
        progress,
      });
    },
    [persist, logActivity, contributeScore],
  );

  // Tasks bridge: completed tasks with goalId nudge goal progress.
  useEffect(() => {
    const off = oslifeBus.on("task.completed", (payload) => {
      const goalId = payload.goalId ?? payload.projectId;
      if (!goalId) return;
      const goal = goalsRef.current.find((g) => g.id === goalId);
      if (!goal) return;
      // Bump by 5 percentage points, capped at 100.
      const bumped = Math.min(100, (goal.progress ?? 0) + 5);
      void updateProgress(goal.id, bumped);
    });
    return () => off();
  }, [updateProgress]);

  const value = useMemo<GoalsContextValue>(
    () => ({
      goals,
      ready,
      create,
      update,
      remove,
      updateProgress,
      toggleMilestone,
    }),
    [goals, ready, create, update, remove, updateProgress, toggleMilestone],
  );

  return (
    <GoalsContext.Provider value={value}>{children}</GoalsContext.Provider>
  );
}

export function useGoals(): GoalsContextValue {
  const ctx = useContext(GoalsContext);
  if (!ctx) throw new Error("useGoals must be used within GoalsProvider");
  return ctx;
}
