import type { ActivityEvent } from "../models/activity";
import type { Notification } from "../models/notification";
import type { LifeScoreContribution } from "../models/lifescore";
import { ACTIVITY_CAP } from "../activity/repository";

export interface OSLifeState {
  ready: boolean;
  activities: ActivityEvent[]; // newest-first
  notifications: Notification[]; // newest-first
  contributions: LifeScoreContribution[];
}

export const INITIAL_STATE: OSLifeState = {
  ready: false,
  activities: [],
  notifications: [],
  contributions: [],
};

export type OSLifeAction =
  | { type: "hydrate"; payload: Omit<OSLifeState, "ready"> }
  | { type: "activity/logged"; payload: ActivityEvent }
  | { type: "notification/created"; payload: Notification }
  | { type: "notification/read"; payload: { id: string } }
  | { type: "notification/dismissed"; payload: { id: string } }
  | { type: "score/contribute"; payload: LifeScoreContribution };

export function reducer(state: OSLifeState, action: OSLifeAction): OSLifeState {
  switch (action.type) {
    case "hydrate":
      return { ...state, ...action.payload, ready: true };
    case "activity/logged":
      return {
        ...state,
        activities: [action.payload, ...state.activities].slice(0, ACTIVITY_CAP),
      };
    case "notification/created":
      return {
        ...state,
        notifications: [action.payload, ...state.notifications],
      };
    case "notification/read":
      return {
        ...state,
        notifications: state.notifications.map((n) =>
          n.id === action.payload.id
            ? { ...n, readAt: n.readAt ?? new Date().toISOString() }
            : n,
        ),
      };
    case "notification/dismissed":
      return {
        ...state,
        notifications: state.notifications.filter(
          (n) => n.id !== action.payload.id,
        ),
      };
    case "score/contribute":
      return {
        ...state,
        contributions: [...state.contributions, action.payload],
      };
    default:
      return state;
  }
}
