import { useMemo } from "react";
import { useTasks } from "./context";
import type { Task, TaskStatus } from "./types";
import type { Priority } from "@/core/models/common";

export type TaskFilters = {
  status?: TaskStatus | "all";
  priority?: Priority | "all";
  category?: string | "all";
  tag?: string;
  search?: string;
  sort?: "created" | "due" | "priority" | "title";
};

const PRIORITY_ORDER: Record<Priority, number> = {
  urgent: 0,
  high: 1,
  medium: 2,
  low: 3,
};

export function useTasksFiltered(filters: TaskFilters): Task[] {
  const { tasks } = useTasks();
  return useMemo(() => {
    let list = tasks.slice();
    if (filters.status && filters.status !== "all") {
      list = list.filter((t) => t.status === filters.status);
    }
    if (filters.priority && filters.priority !== "all") {
      list = list.filter((t) => t.priority === filters.priority);
    }
    if (filters.category && filters.category !== "all") {
      list = list.filter((t) => t.category === filters.category);
    }
    if (filters.tag) {
      list = list.filter((t) => t.tags?.includes(filters.tag!));
    }
    if (filters.search) {
      const q = filters.search.toLowerCase();
      list = list.filter(
        (t) =>
          t.title.toLowerCase().includes(q) ||
          (t.description ?? "").toLowerCase().includes(q) ||
          (t.notes ?? "").toLowerCase().includes(q),
      );
    }
    switch (filters.sort) {
      case "due":
        list.sort((a, b) => (a.dueDate ?? "9999").localeCompare(b.dueDate ?? "9999"));
        break;
      case "priority":
        list.sort(
          (a, b) =>
            PRIORITY_ORDER[a.priority ?? "medium"] -
            PRIORITY_ORDER[b.priority ?? "medium"],
        );
        break;
      case "title":
        list.sort((a, b) => a.title.localeCompare(b.title));
        break;
      case "created":
      default:
        list.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
    }
    return list;
  }, [tasks, filters]);
}

export function useTaskStats() {
  const { tasks } = useTasks();
  return useMemo(() => {
    const byStatus: Record<TaskStatus, number> = {
      inbox: 0,
      planned: 0,
      in_progress: 0,
      done: 0,
      archived: 0,
    };
    for (const t of tasks) byStatus[t.status] += 1;
    const total = tasks.length;
    const done = byStatus.done;
    const rate = total > 0 ? Math.round((done / total) * 100) : 0;

    const sevenDaysAgo = Date.now() - 7 * 86_400_000;
    const completedThisWeek = tasks.filter(
      (t) =>
        t.completedAt &&
        new Date(t.completedAt).getTime() >= sevenDaysAgo,
    ).length;

    const todayISO = new Date().toISOString().slice(0, 10);
    const dueToday = tasks.filter(
      (t) => t.dueDate === todayISO && t.status !== "done" && t.status !== "archived",
    ).length;
    const overdue = tasks.filter(
      (t) =>
        t.dueDate &&
        t.dueDate < todayISO &&
        t.status !== "done" &&
        t.status !== "archived",
    ).length;

    return { byStatus, total, done, rate, completedThisWeek, dueToday, overdue };
  }, [tasks]);
}

export function useTasksDueToday(): Task[] {
  const { tasks } = useTasks();
  return useMemo(() => {
    const today = new Date().toISOString().slice(0, 10);
    return tasks
      .filter(
        (t) =>
          t.status !== "done" &&
          t.status !== "archived" &&
          (t.dueDate === today || (t.dueDate && t.dueDate < today)),
      )
      .sort((a, b) => (a.dueDate ?? "").localeCompare(b.dueDate ?? ""));
  }, [tasks]);
}
