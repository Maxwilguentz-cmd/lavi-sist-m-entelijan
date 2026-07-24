import type { ModuleDescriptor } from "@/core/modules/descriptor";
export const goalsModule: ModuleDescriptor = {
  id: "goals",
  labelKey: "nav.goals",
  route: "/goals",
  contributesTo: ["goals"],
  enabled: false,
};
