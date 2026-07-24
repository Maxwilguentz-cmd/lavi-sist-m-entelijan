import type { EntityId } from "@/core/models/ids";
import type { Tagged, Timestamped } from "@/core/models/common";

export interface Note extends Tagged, Timestamped {
  id: EntityId;
  title: string;
  content: string;
  pinned?: boolean;
}
