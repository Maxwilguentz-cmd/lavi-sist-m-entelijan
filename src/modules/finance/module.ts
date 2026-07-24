import type { ModuleDescriptor } from "@/core/modules/descriptor";
export const financeModule: ModuleDescriptor = {
  id: "finance",
  labelKey: "nav.finance",
  route: "/finance",
  contributesTo: ["finance"],
  enabled: false,
};
