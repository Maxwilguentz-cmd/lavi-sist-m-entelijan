import type { EntityId } from "@/core/models/ids";
import type {
  ISODateTimeString,
  RecurrenceRule,
  Timestamped,
} from "@/core/models/common";
import type { ModuleId } from "@/core/models/module";

export type CalendarCategory =
  | "event"
  | "deadline"
  | "birthday"
  | "study"
  | "appointment";

export interface CalendarEvent extends Timestamped {
  id: EntityId;
  title: string;
  description?: string;
  startsAt: ISODateTimeString;
  endsAt?: ISODateTimeString | null;
  allDay?: boolean;
  location?: string;
  category: CalendarCategory;
  reminderAt?: ISODateTimeString | null;
  recurrence?: RecurrenceRule | null;
  /** When set, this event mirrors a record from another module and is read-only. */
  sourceModuleId?: ModuleId | null;
  sourceId?: EntityId | null;
}

export const CALENDAR_CATEGORIES: CalendarCategory[] = [
  "event",
  "deadline",
  "birthday",
  "study",
  "appointment",
];
