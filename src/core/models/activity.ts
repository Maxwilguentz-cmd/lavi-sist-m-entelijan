import type { EntityId } from "./ids";
import type { ModuleId } from "./module";
import type { ISODateTimeString } from "./common";

export type ActivityType =
  | "task.completed"
  | "task.created"
  | "habit.completed"
  | "lesson.completed"
  | "finance.transaction"
  | "goal.progress"
  | "goal.completed"
  | "note.created"
  | "journal.entry"
  | "health.logged"
  | "internet.updated"
  | "custom";

export interface ActivityEvent {
  id: EntityId;
  moduleId: ModuleId;
  type: ActivityType;
  title: string;
  description?: string;
  at: ISODateTimeString;
  meta?: Record<string, unknown>;
}
