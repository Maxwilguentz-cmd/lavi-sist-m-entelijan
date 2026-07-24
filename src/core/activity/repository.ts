import { getCollection } from "@/data";
import type { ActivityEvent } from "../models/activity";

export const ACTIVITY_CAP = 500;

export const activityRepository = getCollection<ActivityEvent>("core:activity");
