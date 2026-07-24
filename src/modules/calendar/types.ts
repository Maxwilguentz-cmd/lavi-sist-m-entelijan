import type { EntityId } from "@/core/models/ids";
import type {
  ISODateTimeString,
  RecurrenceRule,
  Timestamped,
} from "@/core/models/common";

export interface CalendarEvent extends Timestamped {
  id: EntityId;
  title: string;
  description?: string;
  startsAt: ISODateTimeString;
  endsAt?: ISODateTimeString | null;
  allDay?: boolean;
  location?: string;
  recurrence?: RecurrenceRule | null;
}
