import type { ModuleDescriptor } from "@/core/modules/descriptor";
export const notesModule: ModuleDescriptor = {
  id: "notes",
  labelKey: "nav.notes",
  route: "/notes",
  contributesTo: ["productivity"],
  enabled: false,
};
