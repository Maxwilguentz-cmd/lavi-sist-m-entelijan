import { getCollection } from "@/data";
import type { HealthMetric } from "./types";
export const healthRepository = getCollection<HealthMetric>("module:health");
