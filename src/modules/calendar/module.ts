import type { ModuleDescriptor } from "@/core/modules/descriptor";
export const calendarModule: ModuleDescriptor = {
  id: "calendar",
  labelKey: "nav.calendar",
  route: "/calendar",
  contributesTo: ["productivity"],
  enabled: false,
};
