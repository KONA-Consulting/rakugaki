import { and, desc, eq, isNull, sql } from "drizzle-orm"
import { alias } from "drizzle-orm/pg-core"
import type { Db } from "@/db"
import { drawings, notifications, users } from "@/db/schema"
import { userDisplayName } from "@/features/account/display-name"

export async function listNotifications(db: Db, userId: string, limit = 30) {
  const actor = alias(users, "actor")
  const rows = await db
    .select({
      id: notifications.id,
      kind: notifications.kind,
      drawingId: notifications.drawingId,
      drawingName: drawings.name,
      threadId: notifications.threadId,
      commentId: notifications.commentId,
      readAt: notifications.readAt,
      createdAt: notifications.createdAt,
      actorId: notifications.actorId,
      actorName: actor.name,
      actorEmail: actor.email,
    })
    .from(notifications)
    .innerJoin(drawings, eq(drawings.id, notifications.drawingId))
    .leftJoin(actor, eq(actor.id, notifications.actorId))
    .where(eq(notifications.userId, userId))
    .orderBy(desc(notifications.createdAt))
    .limit(limit)

  return rows.map((row) => ({
    id: row.id,
    kind: row.kind,
    drawingId: row.drawingId,
    drawingName: row.drawingName,
    threadId: row.threadId,
    commentId: row.commentId,
    readAt: row.readAt,
    createdAt: row.createdAt,
    actor: row.actorId
      ? {
          id: row.actorId,
          name: userDisplayName({
            name: row.actorName,
            email: row.actorEmail ?? "",
          }),
        }
      : null,
  }))
}

export async function countUnreadNotifications(db: Db, userId: string) {
  const [row] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(notifications)
    .where(
      and(eq(notifications.userId, userId), isNull(notifications.readAt)),
    )
  return row?.count ?? 0
}

export async function markNotificationRead(
  db: Db,
  userId: string,
  notificationId: string,
) {
  await db
    .update(notifications)
    .set({ readAt: new Date() })
    .where(
      and(
        eq(notifications.id, notificationId),
        eq(notifications.userId, userId),
      ),
    )
}

export async function markAllNotificationsRead(db: Db, userId: string) {
  await db
    .update(notifications)
    .set({ readAt: new Date() })
    .where(
      and(eq(notifications.userId, userId), isNull(notifications.readAt)),
    )
}
