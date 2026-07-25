/**
 * Minimal typed pub/sub bus for cross-module communication.
 * Modules stay decoupled: emitters do not know listeners and vice versa.
 */
import type { ActivityEvent } from "../models/activity";
import type { Notification } from "../models/notification";
import type { LifeScoreContribution } from "../models/lifescore";

export type TaskBusPayload = {
  id: string;
  title: string;
  status: string;
  priority?: string;
  dueDate?: string | null;
  goalId?: string | null;
  projectId?: string | null;
};

export type HabitBusPayload = {
  habitId: string;
  date: string;
  streak: number;
  xp: number;
};

export type GoalBusPayload = {
  id: string;
  progress: number;
};

export type OSLifeEventMap = {
  "activity.logged": ActivityEvent;
  "notification.created": Notification;
  "notification.read": { id: string };
  "score.contributed": LifeScoreContribution;
  "task.created": TaskBusPayload;
  "task.updated": TaskBusPayload;
  "task.deleted": { id: string };
  "task.completed": TaskBusPayload;
  "habit.completed": HabitBusPayload;
  "goal.progress": GoalBusPayload;
  "goal.completed": GoalBusPayload;
};

type Handler<T> = (payload: T) => void;

class EventBus<M extends Record<string, unknown>> {
  private handlers: {
    [K in keyof M]?: Set<Handler<M[K]>>;
  } = {};

  on<K extends keyof M>(event: K, handler: Handler<M[K]>): () => void {
    const set = (this.handlers[event] ??= new Set());
    set.add(handler);
    return () => set.delete(handler);
  }

  off<K extends keyof M>(event: K, handler: Handler<M[K]>): void {
    this.handlers[event]?.delete(handler);
  }

  emit<K extends keyof M>(event: K, payload: M[K]): void {
    this.handlers[event]?.forEach((h) => {
      try {
        h(payload);
      } catch (err) {
        console.error(`[oslife-bus] handler for ${String(event)} threw`, err);
      }
    });
  }
}

export const oslifeBus = new EventBus<OSLifeEventMap>();
