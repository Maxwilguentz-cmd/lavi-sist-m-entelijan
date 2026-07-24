import type { EntityId } from "./ids";
import type { ModuleId } from "./module";
import type { ISODateTimeString } from "./common";

export type NotificationKind = "reminder" | "alert" | "suggestion";

export interface Notification {
  id: EntityId;
  kind: NotificationKind;
  moduleId?: ModuleId;
  title: string;
  body?: string;
  at: ISODateTimeString;
  dueAt?: ISODateTimeString | null;
  readAt?: ISODateTimeString | null;
  actionHref?: string | null;
}
