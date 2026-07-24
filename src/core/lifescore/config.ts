import type { LifeScoreCategory } from "../models/lifescore";

export interface LifeScoreConfig {
  weights: Record<LifeScoreCategory, number>;
}

export const DEFAULT_LIFE_SCORE_CONFIG: LifeScoreConfig = {
  weights: {
    productivity: 1,
    learning: 1,
    finance: 1,
    health: 1,
    discipline: 1,
    goals: 1,
  },
};
