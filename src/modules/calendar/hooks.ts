import { useMemo } from "react";
import { useCalendar } from "./context";
import type { CalendarEvent } from "./types";

export function useEventsInRange(from: Date, to: Date): CalendarEvent[] {
  const { events } = useCalendar();
  return useMemo(() => {
    const f = from.getTime();
    const t = to.getTime();
    return events
      .filter((e) => {
        const s = new Date(e.startsAt).getTime();
        return s >= f && s <= t;
      })
      .sort((a, b) => a.startsAt.localeCompare(b.startsAt));
  }, [events, from, to]);
}

export function useEventsForDay(date: Date): CalendarEvent[] {
  const start = new Date(date);
  start.setHours(0, 0, 0, 0);
  const end = new Date(date);
  end.setHours(23, 59, 59, 999);
  return useEventsInRange(start, end);
}

export function useAgenda(limit = 10): CalendarEvent[] {
  const { events } = useCalendar();
  return useMemo(() => {
    const now = Date.now();
    return events
      .filter((e) => new Date(e.startsAt).getTime() >= now - 86_400_000)
      .sort((a, b) => a.startsAt.localeCompare(b.startsAt))
      .slice(0, limit);
  }, [events, limit]);
}
