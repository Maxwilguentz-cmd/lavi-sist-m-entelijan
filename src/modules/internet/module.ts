import type { ModuleDescriptor } from "@/core/modules/descriptor";
export const internetModule: ModuleDescriptor = {
  id: "internet",
  labelKey: "nav.internet",
  route: "/internet",
  contributesTo: ["finance"],
  enabled: false,
};
