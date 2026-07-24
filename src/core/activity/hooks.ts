import { useOSLife } from "../store/context";
import type { ActivityEvent } from "../models/activity";

export function useActivityFeed(limit?: number): ActivityEvent[] {
  const { state } = useOSLife();
  return typeof limit === "number"
    ? state.activities.slice(0, limit)
    : state.activities;
}

export function useLogActivity() {
  return useOSLife().logActivity;
}
