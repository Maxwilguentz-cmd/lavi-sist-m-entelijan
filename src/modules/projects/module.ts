import type { ModuleDescriptor } from "@/core/modules/descriptor";
export const projectsModule: ModuleDescriptor = {
  id: "projects",
  labelKey: "nav.projects",
  route: "/projects",
  contributesTo: ["productivity", "goals"],
  enabled: false,
};
