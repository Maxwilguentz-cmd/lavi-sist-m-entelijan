import { getCollection } from "@/data";
import type { CalendarEvent } from "./types";
export const calendarRepository = getCollection<CalendarEvent>("module:calendar");
