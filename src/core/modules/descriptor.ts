import type { ModuleId } from "../models/module";
import type { LifeScoreCategory } from "../models/lifescore";

export interface ModuleDescriptor {
  id: ModuleId;
  /** i18n dictionary key path, e.g. "nav.tasks" */
  labelKey: string;
  /** Route path (must exist in src/routes/) */
  route: string;
  /** Categories this module can push contributions to. */
  contributesTo: LifeScoreCategory[];
  /** True once the module ships real UI/logic (Phase 1: all false). */
  enabled?: boolean;
}
