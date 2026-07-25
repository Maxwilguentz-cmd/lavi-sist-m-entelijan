import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { tasksRepository, taskTemplatesRepository } from "./repository";
import type { ChecklistItem, Task, TaskStatus, TaskTemplate } from "./types";
import { nextOccurrence } from "./recurrence";
import { createId } from "@/core/models/ids";
import { nowISO } from "@/core/models/common";
import { useOSLife } from "@/core/store/context";
import { oslifeBus } from "@/core/events/bus";
import type { Priority } from "@/core/models/common";

type TasksContextValue = {
  tasks: Task[];
  templates: TaskTemplate[];
  ready: boolean;
  create: (
    input: Partial<Task> & { title: string },
  ) => Promise<Task>;
  update: (id: string, patch: Partial<Task>) => Promise<Task | null>;
  remove: (id: string) => Promise<void>;
  complete: (id: string) => Promise<void>;
  uncomplete: (id: string) => Promise<void>;
  toggleChecklist: (taskId: string, itemId: string) => Promise<void>;
  saveTemplate: (name: string, task: Task) => Promise<TaskTemplate>;
  createFromTemplate: (templateId: string) => Promise<Task | null>;
};

const TasksContext = createContext<TasksContextValue | null>(null);

const PRIORITY_SCORE: Record<Priority, number> = {
  low: 25,
  medium: 50,
  high: 75,
  urgent: 100,
};

export function TasksProvider({ children }: { children: ReactNode }) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [templates, setTemplates] = useState<TaskTemplate[]>([]);
  const [ready, setReady] = useState(false);
  const { logActivity, contributeScore, notify } = useOSLife();

  useEffect(() => {
    let alive = true;
    Promise.all([tasksRepository.list(), taskTemplatesRepository.list()])
      .then(([t, tpl]) => {
        if (!alive) return;
        setTasks(t);
        setTemplates(tpl);
        setReady(true);
      })
      .catch((err) => console.error("[tasks] hydrate failed", err));
    return () => {
      alive = false;
    };
  }, []);

  const emitBus = useCallback((event: "task.created" | "task.updated" | "task.completed", t: Task) => {
    oslifeBus.emit(event, {
      id: t.id,
      title: t.title,
      status: t.status,
      priority: t.priority,
      dueDate: t.dueDate ?? null,
      goalId: t.goalId ?? null,
      projectId: t.projectId ?? null,
    });
  }, []);

  const create = useCallback<TasksContextValue["create"]>(
    async (input) => {
      const now = nowISO();
      const task: Task = {
        id: createId("tsk"),
        title: input.title,
        description: input.description,
        notes: input.notes,
        status: input.status ?? "inbox",
        priority: input.priority,
        category: input.category,
        tags: input.tags,
        dueDate: input.dueDate ?? null,
        reminderAt: input.reminderAt ?? null,
        completedAt: null,
        projectId: input.projectId ?? null,
        goalId: input.goalId ?? null,
        parentTaskId: input.parentTaskId ?? null,
        checklist: input.checklist ?? [],
        recurrence: input.recurrence ?? null,
        templateId: input.templateId ?? null,
        createdAt: now,
        updatedAt: now,
      };
      await tasksRepository.put(task);
      setTasks((prev) => [task, ...prev]);
      await logActivity({
        moduleId: "tasks",
        type: "task.created",
        title: task.title,
        meta: { taskId: task.id },
      });
      emitBus("task.created", task);
      return task;
    },
    [logActivity, emitBus],
  );

  const update = useCallback<TasksContextValue["update"]>(
    async (id, patch) => {
      const current = tasks.find((t) => t.id === id);
      if (!current) return null;
      const updated: Task = { ...current, ...patch, updatedAt: nowISO() };
      await tasksRepository.put(updated);
      setTasks((prev) => prev.map((t) => (t.id === id ? updated : t)));
      emitBus("task.updated", updated);
      return updated;
    },
    [tasks, emitBus],
  );

  const remove = useCallback(
    async (id: string) => {
      await tasksRepository.remove(id);
      setTasks((prev) => prev.filter((t) => t.id !== id));
      oslifeBus.emit("task.deleted", { id });
    },
    [],
  );

  const complete = useCallback(
    async (id: string) => {
      const current = tasks.find((t) => t.id === id);
      if (!current || current.status === "done") return;
      const now = nowISO();
      const done: Task = {
        ...current,
        status: "done",
        completedAt: now,
        updatedAt: now,
      };
      await tasksRepository.put(done);
      setTasks((prev) => prev.map((t) => (t.id === id ? done : t)));

      await logActivity({
        moduleId: "tasks",
        type: "task.completed",
        title: done.title,
        meta: { taskId: done.id, priority: done.priority, goalId: done.goalId },
      });
      await contributeScore({
        moduleId: "tasks",
        category: "productivity",
        value: PRIORITY_SCORE[done.priority ?? "medium"],
        weight: 1,
      });
      emitBus("task.completed", done);

      // Recurring: spawn the next occurrence
      if (done.recurrence && done.dueDate) {
        const next = nextOccurrence(done.dueDate, done.recurrence);
        if (next) {
          const now2 = nowISO();
          const nextTask: Task = {
            ...done,
            id: createId("tsk"),
            status: "planned",
            completedAt: null,
            dueDate: next,
            createdAt: now2,
            updatedAt: now2,
          };
          await tasksRepository.put(nextTask);
          setTasks((prev) => [nextTask, ...prev]);
          emitBus("task.created", nextTask);
        }
      }
    },
    [tasks, logActivity, contributeScore, emitBus],
  );

  const uncomplete = useCallback(
    async (id: string) => {
      const current = tasks.find((t) => t.id === id);
      if (!current) return;
      const updated: Task = {
        ...current,
        status: "in_progress",
        completedAt: null,
        updatedAt: nowISO(),
      };
      await tasksRepository.put(updated);
      setTasks((prev) => prev.map((t) => (t.id === id ? updated : t)));
      emitBus("task.updated", updated);
    },
    [tasks, emitBus],
  );

  const toggleChecklist = useCallback(
    async (taskId: string, itemId: string) => {
      const current = tasks.find((t) => t.id === taskId);
      if (!current) return;
      const checklist: ChecklistItem[] = (current.checklist ?? []).map((i) =>
        i.id === itemId ? { ...i, done: !i.done } : i,
      );
      const updated: Task = { ...current, checklist, updatedAt: nowISO() };
      await tasksRepository.put(updated);
      setTasks((prev) => prev.map((t) => (t.id === taskId ? updated : t)));
    },
    [tasks],
  );

  const saveTemplate = useCallback(
    async (name: string, task: Task) => {
      const now = nowISO();
      const tpl: TaskTemplate = {
        id: createId("tpl"),
        name,
        createdAt: now,
        updatedAt: now,
        template: {
          title: task.title,
          description: task.description,
          notes: task.notes,
          priority: task.priority,
          category: task.category,
          tags: task.tags,
          dueDate: null,
          reminderAt: null,
          projectId: task.projectId ?? null,
          goalId: task.goalId ?? null,
          parentTaskId: null,
          checklist: task.checklist,
          recurrence: task.recurrence ?? null,
          templateId: null,
        },
      };
      await taskTemplatesRepository.put(tpl);
      setTemplates((p) => [tpl, ...p]);
      return tpl;
    },
    [],
  );

  const createFromTemplate = useCallback(
    async (templateId: string) => {
      const tpl = templates.find((t) => t.id === templateId);
      if (!tpl) return null;
      return create({ ...tpl.template, title: tpl.template.title, status: "planned", templateId: tpl.id });
    },
    [templates, create],
  );

  // Reminder scheduling: naive check on mount + interval
  useEffect(() => {
    const fired = new Set<string>();
    function check() {
      const now = Date.now();
      for (const t of tasks) {
        if (t.status === "done" || t.status === "archived") continue;
        if (!t.reminderAt) continue;
        const at = new Date(t.reminderAt).getTime();
        if (!Number.isFinite(at)) continue;
        if (at <= now && !fired.has(t.id)) {
          fired.add(t.id);
          void notify({
            moduleId: "tasks",
            kind: "reminder",
            title: t.title,
            body: t.description,
            dueAt: t.dueDate ? new Date(t.dueDate).toISOString() : null,
            actionHref: "/tasks",
          });
        }
      }
    }
    check();
    const iv = setInterval(check, 60_000);
    return () => clearInterval(iv);
  }, [tasks, notify]);

  const value = useMemo<TasksContextValue>(
    () => ({
      tasks,
      templates,
      ready,
      create,
      update,
      remove,
      complete,
      uncomplete,
      toggleChecklist,
      saveTemplate,
      createFromTemplate,
    }),
    [
      tasks,
      templates,
      ready,
      create,
      update,
      remove,
      complete,
      uncomplete,
      toggleChecklist,
      saveTemplate,
      createFromTemplate,
    ],
  );

  return (
    <TasksContext.Provider value={value}>{children}</TasksContext.Provider>
  );
}

export function useTasks(): TasksContextValue {
  const ctx = useContext(TasksContext);
  if (!ctx) throw new Error("useTasks must be used within TasksProvider");
  return ctx;
}

export function useOptionalTasks(): TasksContextValue | null {
  return useContext(TasksContext);
}
