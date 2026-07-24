import type { ModuleDescriptor } from "@/core/modules/descriptor";
export const learningModule: ModuleDescriptor = {
  id: "learning",
  labelKey: "nav.learning",
  route: "/learning",
  contributesTo: ["learning"],
  enabled: false,
};
