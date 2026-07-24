import { getCollection } from "@/data";
import type { Notification } from "../models/notification";

export const notificationRepository =
  getCollection<Notification>("core:notifications");
