import { getCollection } from "@/data";
import type { Goal } from "./types";
export const goalsRepository = getCollection<Goal>("module:goals");
