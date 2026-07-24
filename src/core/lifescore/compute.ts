import {
  LIFE_SCORE_CATEGORIES,
  type LifeScoreBreakdown,
  type LifeScoreCategory,
  type LifeScoreContribution,
} from "../models/lifescore";
import { DEFAULT_LIFE_SCORE_CONFIG, type LifeScoreConfig } from "./config";

function emptyByCategory(): Record<LifeScoreCategory, number> {
  return LIFE_SCORE_CATEGORIES.reduce(
    (acc, c) => {
      acc[c] = 0;
      return acc;
    },
    {} as Record<LifeScoreCategory, number>,
  );
}

export function computeLifeScore(
  contributions: LifeScoreContribution[],
  config: LifeScoreConfig = DEFAULT_LIFE_SCORE_CONFIG,
): LifeScoreBreakdown {
  const byCategory = emptyByCategory();
  const sums = emptyByCategory();
  const weights = emptyByCategory();

  for (const c of contributions) {
    const w = c.weight ?? 1;
    sums[c.category] += clamp(c.value, 0, 100) * w;
    weights[c.category] += w;
  }

  for (const cat of LIFE_SCORE_CATEGORIES) {
    byCategory[cat] = weights[cat] > 0 ? sums[cat] / weights[cat] : 0;
  }

  let overallSum = 0;
  let overallWeight = 0;
  for (const cat of LIFE_SCORE_CATEGORIES) {
    const w = config.weights[cat] ?? 1;
    overallSum += byCategory[cat] * w;
    overallWeight += w;
  }
  const overall = overallWeight > 0 ? overallSum / overallWeight : 0;

  return { overall: Math.round(overall), byCategory };
}

function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n));
}
