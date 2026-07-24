import type { EntityId } from "@/core/models/ids";
import type {
  ISODateString,
  MoneyAmount,
  Timestamped,
} from "@/core/models/common";

export interface InternetPlan extends Timestamped {
  id: EntityId;
  provider: string;
  planName: string;
  cost: MoneyAmount;
  dataQuotaGb?: number;
  renewsOn?: ISODateString | null;
}

export interface InternetUsage {
  id: EntityId;
  planId: EntityId;
  date: ISODateString;
  usedGb: number;
}
