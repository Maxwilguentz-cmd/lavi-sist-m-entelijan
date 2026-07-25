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
import { calendarRepository } from "./repository";
import type { CalendarEvent } from "./types";
import { createId } from "@/core/models/ids";
import { nowISO } from "@/core/models/common";
import { useOSLife } from "@/core/store/context";
import { oslifeBus } from "@/core/events/bus";

type CalendarContextValue = {
  events: CalendarEvent[];
  ready: boolean;
  create: (
    input: Partial<CalendarEvent> & { title: string; startsAt: string },
  ) => Promise<CalendarEvent>;
  update: (id: string, patch: Partial<CalendarEvent>) => Promise<CalendarEvent | null>;
  remove: (id: string) => Promise<void>;
};

const CalendarContext = createContext<CalendarContextValue | null>(null);

export function CalendarProvider({ children }: { children: ReactNode }) {
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [ready, setReady] = useState(false);
  const { logActivity, notify } = useOSLife();
  const eventsRef = useRef<CalendarEvent[]>([]);
  eventsRef.current = events;

  useEffect(() => {
    let alive = true;
    calendarRepository
      .list()
      .then((e) => {
        if (!alive) return;
        setEvents(e);
        setReady(true);
      })
      .catch((err) => console.error("[calendar] hydrate failed", err));
    return () => {
      alive = false;
    };
  }, []);

  const create = useCallback<CalendarContextValue["create"]>(
    async (input) => {
      const now = nowISO();
      const evt: CalendarEvent = {
        id: createId("cal"),
        title: input.title,
        description: input.description,
        startsAt: input.startsAt,
        endsAt: input.endsAt ?? null,
        allDay: input.allDay,
        location: input.location,
        category: input.category ?? "event",
        reminderAt: input.reminderAt ?? null,
        recurrence: input.recurrence ?? null,
        sourceModuleId: input.sourceModuleId ?? null,
        sourceId: input.sourceId ?? null,
        createdAt: now,
        updatedAt: now,
      };
      await calendarRepository.put(evt);
      setEvents((prev) => [evt, ...prev]);
      if (!evt.sourceModuleId) {
        await logActivity({
          moduleId: "calendar",
          type: "custom",
          title: evt.title,
          meta: { eventId: evt.id, category: evt.category },
        });
      }
      return evt;
    },
    [logActivity],
  );

  const update = useCallback<CalendarContextValue["update"]>(
    async (id, patch) => {
      const cur = eventsRef.current.find((e) => e.id === id);
      if (!cur) return null;
      const updated: CalendarEvent = { ...cur, ...patch, updatedAt: nowISO() };
      await calendarRepository.put(updated);
      setEvents((prev) => prev.map((e) => (e.id === id ? updated : e)));
      return updated;
    },
    [],
  );

  const remove = useCallback(async (id: string) => {
    await calendarRepository.remove(id);
    setEvents((prev) => prev.filter((e) => e.id !== id));
  }, []);

  // Tasks bridge: mirror task deadlines as read-only calendar entries.
  useEffect(() => {
    async function mirrorTask(payload: {
      id: string;
      title: string;
      status: string;
      dueDate?: string | null;
    }) {
      const list = eventsRef.current;
      const existing = list.find(
        (e) => e.sourceModuleId === "tasks" && e.sourceId === (payload.id as unknown as string),
      );
      if (!payload.dueDate || payload.status === "done" || payload.status === "archived") {
        if (existing) await remove(existing.id);
        return;
      }
      const startsAt = new Date(payload.dueDate + "T09:00:00").toISOString();
      if (existing) {
        await update(existing.id, {
          title: payload.title,
          startsAt,
          allDay: true,
        });
      } else {
        await create({
          title: payload.title,
          startsAt,
          allDay: true,
          category: "deadline",
          sourceModuleId: "tasks",
          sourceId: payload.id as never,
        });
      }
    }

    const off1 = oslifeBus.on("task.created", mirrorTask);
    const off2 = oslifeBus.on("task.updated", mirrorTask);
    const off3 = oslifeBus.on("task.completed", (p) => {
      const existing = eventsRef.current.find(
        (e) => e.sourceModuleId === "tasks" && e.sourceId === (p.id as never),
      );
      if (existing) void remove(existing.id);
    });
    const off4 = oslifeBus.on("task.deleted", (p) => {
      const existing = eventsRef.current.find(
        (e) => e.sourceModuleId === "tasks" && e.sourceId === (p.id as never),
      );
      if (existing) void remove(existing.id);
    });
    return () => {
      off1();
      off2();
      off3();
      off4();
    };
  }, [create, update, remove]);

  // Reminders
  useEffect(() => {
    const fired = new Set<string>();
    function check() {
      const now = Date.now();
      for (const e of events) {
        if (!e.reminderAt) continue;
        const t = new Date(e.reminderAt).getTime();
        if (!Number.isFinite(t)) continue;
        if (t <= now && !fired.has(e.id)) {
          fired.add(e.id);
          void notify({
            moduleId: "calendar",
            kind: "reminder",
            title: e.title,
            body: e.description,
            dueAt: e.startsAt,
            actionHref: "/calendar",
          });
        }
      }
    }
    check();
    const iv = setInterval(check, 60_000);
    return () => clearInterval(iv);
  }, [events, notify]);

  const value = useMemo<CalendarContextValue>(
    () => ({ events, ready, create, update, remove }),
    [events, ready, create, update, remove],
  );

  return (
    <CalendarContext.Provider value={value}>{children}</CalendarContext.Provider>
  );
}

export function useCalendar(): CalendarContextValue {
  const ctx = useContext(CalendarContext);
  if (!ctx) throw new Error("useCalendar must be used within CalendarProvider");
  return ctx;
}
