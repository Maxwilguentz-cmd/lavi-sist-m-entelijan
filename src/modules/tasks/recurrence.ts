import type { RecurrenceRule, ISODateString } from "@/core/models/common";

export function nextOccurrence(
  from: ISODateString,
  rule: RecurrenceRule,
): ISODateString | null {
  const interval = rule.interval ?? 1;
  const d = new Date(from + "T00:00:00");
  switch (rule.frequency) {
    case "daily":
      d.setDate(d.getDate() + interval);
      break;
    case "weekly":
      d.setDate(d.getDate() + 7 * interval);
      break;
    case "monthly":
      d.setMonth(d.getMonth() + interval);
      break;
    case "yearly":
      d.setFullYear(d.getFullYear() + interval);
      break;
  }
  const iso = d.toISOString().slice(0, 10);
  if (rule.until && iso > rule.until) return null;
  return iso;
}
