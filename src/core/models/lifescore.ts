import type { EntityId } from "./ids";
import type { ModuleId } from "./module";
import type { ISODateTimeString } from "./common";

export const LIFE_SCORE_CATEGORIES = [
  "productivity",
  "learning",
  "finance",
  "health",
  "discipline",
  "goals",
] as const;

export type LifeScoreCategory = (typeof LIFE_SCORE_CATEGORIES)[number];

export interface LifeScoreContribution {
  id: EntityId;
  moduleId: ModuleId;
  category: LifeScoreCategory;
  /** 0-100 raw contribution */
  value: number;
  /** relative weight, default 1 */
  weight?: number;
  at: ISODateTimeString;
}

export interface LifeScoreBreakdown {
  overall: number; // 0-100
  byCategory: Record<LifeScoreCategory, number>; // 0-100 each
}
