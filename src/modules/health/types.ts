import type { EntityId } from "@/core/models/ids";
import type { ISODateString, Timestamped } from "@/core/models/common";

export type HealthMetricKind =
  | "weight"
  | "sleep"
  | "steps"
  | "water"
  | "workout"
  | "custom";

export interface HealthMetric extends Timestamped {
  id: EntityId;
  kind: HealthMetricKind;
  value: number;
  unit: string;
  date: ISODateString;
  notes?: string;
}
