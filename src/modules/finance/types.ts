import type { EntityId } from "@/core/models/ids";
import type {
  ISODateString,
  MoneyAmount,
  Tagged,
  Timestamped,
} from "@/core/models/common";

export type TransactionKind = "income" | "expense" | "transfer";

export interface FinanceAccount extends Timestamped {
  id: EntityId;
  name: string;
  currency: string;
  balance: number;
}

export interface FinanceTransaction extends Tagged, Timestamped {
  id: EntityId;
  kind: TransactionKind;
  amount: MoneyAmount;
  accountId?: EntityId;
  category?: string;
  description?: string;
  date: ISODateString;
}

export interface Budget extends Timestamped {
  id: EntityId;
  category: string;
  amount: MoneyAmount;
  period: "monthly" | "weekly" | "yearly";
}
