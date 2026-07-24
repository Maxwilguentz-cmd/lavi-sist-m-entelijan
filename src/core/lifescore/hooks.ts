import { useMemo } from "react";
import { useOSLife } from "../store/context";
import { computeLifeScore } from "./compute";
import { DEFAULT_LIFE_SCORE_CONFIG, type LifeScoreConfig } from "./config";
import type { LifeScoreBreakdown } from "../models/lifescore";

export function useLifeScore(
  config: LifeScoreConfig = DEFAULT_LIFE_SCORE_CONFIG,
): LifeScoreBreakdown {
  const { state } = useOSLife();
  return useMemo(
    () => computeLifeScore(state.contributions, config),
    [state.contributions, config],
  );
}

export function useContributeScore() {
  return useOSLife().contributeScore;
}
