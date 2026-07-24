export const MODULE_IDS = [
  "tasks",
  "calendar",
  "habits",
  "finance",
  "learning",
  "goals",
  "projects",
  "notes",
  "journal",
  "health",
  "internet",
  "profile",
] as const;

export type ModuleId = (typeof MODULE_IDS)[number];
