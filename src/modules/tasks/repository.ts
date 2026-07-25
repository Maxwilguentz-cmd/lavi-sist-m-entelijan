import { getCollection } from "@/data";
import type { Task, TaskTemplate } from "./types";

export const tasksRepository = getCollection<Task>("module:tasks");
export const taskTemplatesRepository = getCollection<TaskTemplate>(
  "module:task-templates",
);
