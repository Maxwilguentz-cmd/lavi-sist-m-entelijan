import type { ModuleDescriptor } from "@/core/modules/descriptor";
export const journalModule: ModuleDescriptor = {
  id: "journal",
  labelKey: "nav.journal",
  route: "/journal",
  contributesTo: ["discipline", "health"],
  enabled: false,
};
