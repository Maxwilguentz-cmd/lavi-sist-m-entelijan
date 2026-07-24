import type { EntityId } from "@/core/models/ids";
import type { ISODateTimeString, Tagged, Timestamped } from "@/core/models/common";

export interface Course extends Tagged, Timestamped {
  id: EntityId;
  title: string;
  provider?: string;
  url?: string;
  progress: number; // 0-100
  startedAt?: ISODateTimeString | null;
  completedAt?: ISODateTimeString | null;
}

export interface Lesson extends Timestamped {
  id: EntityId;
  courseId: EntityId;
  title: string;
  durationMinutes?: number;
  completedAt?: ISODateTimeString | null;
}
