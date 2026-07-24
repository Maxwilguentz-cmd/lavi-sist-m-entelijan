import type { ModuleDescriptor } from "./descriptor";
import type { ModuleId } from "../models/module";

import { tasksModule } from "@/modules/tasks/module";
import { calendarModule } from "@/modules/calendar/module";
import { habitsModule } from "@/modules/habits/module";
import { financeModule } from "@/modules/finance/module";
import { learningModule } from "@/modules/learning/module";
import { goalsModule } from "@/modules/goals/module";
import { projectsModule } from "@/modules/projects/module";
import { notesModule } from "@/modules/notes/module";
import { journalModule } from "@/modules/journal/module";
import { healthModule } from "@/modules/health/module";
import { internetModule } from "@/modules/internet/module";

const MODULES: ModuleDescriptor[] = [
  tasksModule,
  calendarModule,
  habitsModule,
  financeModule,
  learningModule,
  goalsModule,
  projectsModule,
  notesModule,
  journalModule,
  healthModule,
  internetModule,
];

export function listModules(): ModuleDescriptor[] {
  return MODULES;
}

export function getModule(id: ModuleId): ModuleDescriptor | undefined {
  return MODULES.find((m) => m.id === id);
}
