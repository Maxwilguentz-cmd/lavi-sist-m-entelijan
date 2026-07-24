import type { EntityId } from "@/core/models/ids";
import type {
  ISODateString,
  RecurrenceRule,
  Timestamped,
} from "@/core/models/common";

export interface Habit extends Timestamped {
  id: EntityId;
  name: string;
  description?: string;
  cadence: RecurrenceRule;
  target?: number; // e.g. count per period
  color?: string;
}

export interface HabitCompletion {
  id: EntityId;
  habitId: EntityId;
  date: ISODateString;
  count?: number;
}
