import type { EntityId } from "@/core/models/ids";
import type {
  ISODateString,
  ISODateTimeString,
  RecurrenceRule,
  Timestamped,
} from "@/core/models/common";

export interface Habit extends Timestamped {
  id: EntityId;
  name: string;
  description?: string;
  cadence: RecurrenceRule;
  target?: number;
  color?: string;
  category?: string;
  reminderAt?: ISODateTimeString | null;
  linkedGoalId?: EntityId | null;
  xpPerCompletion?: number;
}

export interface HabitCompletion {
  id: EntityId;
  habitId: EntityId;
  date: ISODateString;
  count?: number;
}

export type HabitBadgeTier = "bronze" | "silver" | "gold" | "diamond";

export interface HabitBadge {
  tier: HabitBadgeTier;
  threshold: number;
  awardedAt: ISODateTimeString;
}

export interface HabitStat {
  id: EntityId; // === habitId
  habitId: EntityId;
  xp: number;
  totalCompletions: number;
  currentStreak: number;
  longestStreak: number;
  lastCompletedOn?: ISODateString | null;
  badges: HabitBadge[];
}

export const BADGE_THRESHOLDS: { tier: HabitBadgeTier; at: number }[] = [
  { tier: "bronze", at: 7 },
  { tier: "silver", at: 30 },
  { tier: "gold", at: 100 },
  { tier: "diamond", at: 365 },
];
