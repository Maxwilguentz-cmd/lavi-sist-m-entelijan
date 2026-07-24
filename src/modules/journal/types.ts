import type { EntityId } from "@/core/models/ids";
import type {
  ISODateString,
  Tagged,
  Timestamped,
} from "@/core/models/common";

export type Mood = 1 | 2 | 3 | 4 | 5;

export interface JournalEntry extends Tagged, Timestamped {
  id: EntityId;
  date: ISODateString;
  title?: string;
  content: string;
  mood?: Mood;
}
