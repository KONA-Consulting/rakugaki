import { queryOptions } from "@tanstack/react-query"
import {
  getNotifications,
  getUnreadNotificationCount,
} from "./server"

export const notificationsQueryOptions = () =>
  queryOptions({
    queryKey: ["notifications"] as const,
    queryFn: () => getNotifications(),
  })

export const unreadNotificationsQueryOptions = () =>
  queryOptions({
    queryKey: ["notifications", "unread-count"] as const,
    queryFn: () => getUnreadNotificationCount(),
  })
