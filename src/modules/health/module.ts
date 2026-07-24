import type { ModuleDescriptor } from "@/core/modules/descriptor";
export const healthModule: ModuleDescriptor = {
  id: "health",
  labelKey: "nav.health",
  route: "/health",
  contributesTo: ["health"],
  enabled: false,
};
