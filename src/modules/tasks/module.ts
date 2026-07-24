import type { ModuleDescriptor } from "@/core/modules/descriptor";
export const tasksModule: ModuleDescriptor = {
  id: "tasks",
  labelKey: "nav.tasks",
  route: "/tasks",
  contributesTo: ["productivity", "discipline"],
  enabled: false,
};
