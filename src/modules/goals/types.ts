import type { EntityId } from "@/core/models/ids";
import type {
  ISODateString,
  ISODateTimeString,
  Priority,
  Status,
  Tagged,
  Timestamped,
} from "@/core/models/common";

export type GoalHorizon = "short" | "medium" | "long";

export interface GoalMilestone {
  id: string;
  title: string;
  done: boolean;
  dueDate?: ISODateString | null;
  completedAt?: ISODateTimeString | null;
}

export interface Goal extends Tagged, Timestamped {
  id: EntityId;
  title: string;
  description?: string;
  status: Status;
  progress: number; // 0-100
  horizon: GoalHorizon;
  priority?: Priority;
  targetDate?: ISODateString | null;
  reminderAt?: ISODateTimeString | null;
  milestones?: GoalMilestone[];
  linkedTaskIds?: EntityId[];
  linkedHabitIds?: EntityId[];
  metric?: {
    unit: string;
    target: number;
    current: number;
  };
}
