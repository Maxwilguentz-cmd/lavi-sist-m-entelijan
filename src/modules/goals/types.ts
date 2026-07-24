import type { EntityId } from "@/core/models/ids";
import type {
  ISODateString,
  Status,
  Tagged,
  Timestamped,
} from "@/core/models/common";

export interface Goal extends Tagged, Timestamped {
  id: EntityId;
  title: string;
  description?: string;
  status: Status;
  progress: number; // 0-100
  targetDate?: ISODateString | null;
  metric?: {
    unit: string;
    target: number;
    current: number;
  };
}
