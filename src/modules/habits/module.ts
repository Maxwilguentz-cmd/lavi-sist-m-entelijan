import type { ModuleDescriptor } from "@/core/modules/descriptor";
export const habitsModule: ModuleDescriptor = {
  id: "habits",
  labelKey: "nav.habits",
  route: "/habits",
  contributesTo: ["discipline", "health"],
  enabled: false,
};
