"use server"

import { createServerFn } from "@tanstack/react-start"
import { z } from "zod"
import { db } from "@/db"
import { listUpdates } from "@/features/list-updates/hub"
import { NOTIFICATIONS_CHANGED } from "@/features/list-updates/protocol"
import { authMiddleware } from "@/middleware/auth"
import {
  countUnreadNotifications,
  listNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from "./store"

export const getNotifications = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(({ context }) => listNotifications(db, context.session.user.id))

export const getUnreadNotificationCount = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(({ context }) =>
    countUnreadNotifications(db, context.session.user.id),
  )

export const markMyNotificationRead = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(z.string())
  .handler(async ({ data: id, context }) => {
    await markNotificationRead(db, context.session.user.id, id)
    listUpdates.notify(NOTIFICATIONS_CHANGED)
  })

export const markMyNotificationsRead = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await markAllNotificationsRead(db, context.session.user.id)
    listUpdates.notify(NOTIFICATIONS_CHANGED)
  })
