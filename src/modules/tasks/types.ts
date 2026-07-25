import type { EntityId } from "@/core/models/ids";
import type {
  ISODateString,
  ISODateTimeString,
  Priority,
  RecurrenceRule,
  Tagged,
  Timestamped,
} from "@/core/models/common";

export type TaskStatus =
  | "inbox"
  | "planned"
  | "in_progress"
  | "done"
  | "archived";

export interface ChecklistItem {
  id: string;
  text: string;
  done: boolean;
}

export interface Task extends Tagged, Timestamped {
  id: EntityId;
  title: string;
  description?: string;
  notes?: string;
  status: TaskStatus;
  priority?: Priority;
  category?: string;
  dueDate?: ISODateString | null;
  reminderAt?: ISODateTimeString | null;
  completedAt?: ISODateTimeString | null;
  projectId?: EntityId | null;
  goalId?: EntityId | null;
  parentTaskId?: EntityId | null;
  checklist?: ChecklistItem[];
  recurrence?: RecurrenceRule | null;
  templateId?: EntityId | null;
}

export interface TaskTemplate extends Timestamped {
  id: EntityId;
  name: string;
  template: Omit<Task, "id" | "createdAt" | "updatedAt" | "completedAt" | "status">;
}

export const TASK_STATUSES: TaskStatus[] = [
  "inbox",
  "planned",
  "in_progress",
  "done",
  "archived",
];

export const TASK_PRIORITIES: Priority[] = ["low", "medium", "high", "urgent"];
