import type { EntityId } from "@/core/models/ids";
import type {
  ISODateString,
  Priority,
  Status,
  Tagged,
  Timestamped,
} from "@/core/models/common";

export interface Task extends Tagged, Timestamped {
  id: EntityId;
  title: string;
  notes?: string;
  status: Status;
  priority?: Priority;
  dueDate?: ISODateString | null;
  completedAt?: string | null;
  projectId?: EntityId | null;
}
