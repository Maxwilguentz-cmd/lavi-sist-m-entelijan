import { getCollection } from "@/data";
import type { InternetPlan, InternetUsage } from "./types";
export const internetPlansRepository = getCollection<InternetPlan>(
  "module:internet-plans",
);
export const internetUsageRepository = getCollection<InternetUsage>(
  "module:internet-usage",
);
