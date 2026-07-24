export type ISODateString = string; // YYYY-MM-DD
export type ISODateTimeString = string; // full ISO

export type Priority = "low" | "medium" | "high" | "urgent";
export type Status = "pending" | "in_progress" | "done" | "archived" | "cancelled";

export interface Timestamped {
  createdAt: ISODateTimeString;
  updatedAt: ISODateTimeString;
}

export interface Tagged {
  tags?: string[];
}

export interface MoneyAmount {
  amount: number; // stored in minor units or decimal — module decides
  currency: string; // ISO code e.g. HTG, USD, EUR
}

export type RecurrenceFrequency = "daily" | "weekly" | "monthly" | "yearly";

export interface RecurrenceRule {
  frequency: RecurrenceFrequency;
  interval?: number; // every N units, default 1
  byWeekday?: number[]; // 0=Sun ... 6=Sat
  until?: ISODateString | null;
}

export function nowISO(): ISODateTimeString {
  return new Date().toISOString();
}
