import { getCollection } from "@/data";
import type { Task } from "./types";
export const tasksRepository = getCollection<Task>("module:tasks");
