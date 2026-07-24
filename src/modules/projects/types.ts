import type { EntityId } from "@/core/models/ids";
import type {
  ISODateString,
  Status,
  Tagged,
  Timestamped,
} from "@/core/models/common";

export interface Project extends Tagged, Timestamped {
  id: EntityId;
  name: string;
  description?: string;
  status: Status;
  startDate?: ISODateString | null;
  endDate?: ISODateString | null;
  goalId?: EntityId | null;
}
