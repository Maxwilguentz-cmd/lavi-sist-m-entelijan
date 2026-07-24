import { useMemo } from "react";
import { useOSLife } from "../store/context";
import type { Notification } from "../models/notification";

export function useNotifications() {
  const { state, notify, markNotificationRead, dismissNotification } = useOSLife();
  const unreadCount = useMemo(
    () => state.notifications.filter((n) => !n.readAt).length,
    [state.notifications],
  );
  return {
    notifications: state.notifications as Notification[],
    unreadCount,
    notify,
    markRead: markNotificationRead,
    dismiss: dismissNotification,
  };
}
