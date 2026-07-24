import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  type ReactNode,
} from "react";
import { reducer, INITIAL_STATE, type OSLifeAction, type OSLifeState } from "./reducer";
import { activityRepository, ACTIVITY_CAP } from "../activity/repository";
import { notificationRepository } from "../notifications/repository";
import { getCollection } from "@/data";
import { oslifeBus } from "../events/bus";
import { createId } from "../models/ids";
import { nowISO } from "../models/common";
import type { ActivityEvent } from "../models/activity";
import type { Notification } from "../models/notification";
import type {
  LifeScoreCategory,
  LifeScoreContribution,
} from "../models/lifescore";
import type { ModuleId } from "../models/module";

const contributionRepository = getCollection<LifeScoreContribution>(
  "core:lifescore-contributions",
);

interface OSLifeContextValue {
  state: OSLifeState;
  logActivity: (
    input: Omit<ActivityEvent, "id" | "at"> & { at?: string },
  ) => Promise<ActivityEvent>;
  notify: (
    input: Omit<Notification, "id" | "at" | "readAt"> & { at?: string },
  ) => Promise<Notification>;
  markNotificationRead: (id: string) => Promise<void>;
  dismissNotification: (id: string) => Promise<void>;
  contributeScore: (input: {
    moduleId: ModuleId;
    category: LifeScoreCategory;
    value: number;
    weight?: number;
  }) => Promise<LifeScoreContribution>;
}

const OSLifeContext = createContext<OSLifeContextValue | null>(null);

export function OSLifeProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, INITIAL_STATE);

  // Hydrate from repositories on mount.
  useEffect(() => {
    let alive = true;
    (async () => {
      const [activities, notifications, contributions] = await Promise.all([
        activityRepository.list(),
        notificationRepository.list(),
        contributionRepository.list(),
      ]);
      if (!alive) return;
      dispatch({
        type: "hydrate",
        payload: {
          activities: activities
            .slice()
            .sort((a, b) => (a.at < b.at ? 1 : -1))
            .slice(0, ACTIVITY_CAP),
          notifications: notifications
            .slice()
            .sort((a, b) => (a.at < b.at ? 1 : -1)),
          contributions,
        },
      });
    })().catch((err) => console.error("[oslife] hydrate failed", err));
    return () => {
      alive = false;
    };
  }, []);

  const value = useMemo<OSLifeContextValue>(() => {
    const persist = (action: OSLifeAction) => dispatch(action);

    return {
      state,
      async logActivity(input) {
        const event: ActivityEvent = {
          id: createId("act"),
          at: input.at ?? nowISO(),
          moduleId: input.moduleId,
          type: input.type,
          title: input.title,
          description: input.description,
          meta: input.meta,
        };
        await activityRepository.put(event);
        persist({ type: "activity/logged", payload: event });
        oslifeBus.emit("activity.logged", event);
        return event;
      },
      async notify(input) {
        const n: Notification = {
          id: createId("ntf"),
          at: input.at ?? nowISO(),
          kind: input.kind,
          moduleId: input.moduleId,
          title: input.title,
          body: input.body,
          dueAt: input.dueAt ?? null,
          readAt: null,
          actionHref: input.actionHref ?? null,
        };
        await notificationRepository.put(n);
        persist({ type: "notification/created", payload: n });
        oslifeBus.emit("notification.created", n);
        return n;
      },
      async markNotificationRead(id) {
        const existing = await notificationRepository.get(id);
        if (existing) {
          await notificationRepository.put({
            ...existing,
            readAt: existing.readAt ?? nowISO(),
          });
        }
        persist({ type: "notification/read", payload: { id } });
        oslifeBus.emit("notification.read", { id });
      },
      async dismissNotification(id) {
        await notificationRepository.remove(id);
        persist({ type: "notification/dismissed", payload: { id } });
      },
      async contributeScore(input) {
        const c: LifeScoreContribution = {
          id: createId("scr"),
          moduleId: input.moduleId,
          category: input.category,
          value: input.value,
          weight: input.weight,
          at: nowISO(),
        };
        await contributionRepository.put(c);
        persist({ type: "score/contribute", payload: c });
        oslifeBus.emit("score.contributed", c);
        return c;
      },
    };
  }, [state]);

  return (
    <OSLifeContext.Provider value={value}>{children}</OSLifeContext.Provider>
  );
}

export function useOSLife(): OSLifeContextValue {
  const ctx = useContext(OSLifeContext);
  if (!ctx) throw new Error("useOSLife must be used within OSLifeProvider");
  return ctx;
}
