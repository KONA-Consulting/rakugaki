import { eq, inArray } from "drizzle-orm"
import type { Db } from "@/db"
import { comments, drawings, notifications, users } from "@/db/schema"
import { env } from "@/env"
import { userDisplayName } from "@/features/account/display-name"
import { mentionPlainText } from "@/features/comments/mentions"
import {
  odooMailConfigured,
  type OdooMailConfig,
  sendViaOdoo,
} from "./odoo-mail"

export type MentionEmailPayload = {
  to: string
  subject: string
  text: string
}

export type ResendConfig = {
  apiKey?: string
  from?: string
}

/** Builds the mention email subject + text. Pure for unit tests. */
export function buildMentionEmail(input: {
  actorName: string
  drawingName: string
  commentBody: string
  link: string
}): { subject: string; text: string } {
  return {
    subject: `${input.actorName} mentioned you on ${input.drawingName}`,
    text: [
      `${input.actorName} mentioned you on “${input.drawingName}”:`,
      "",
      mentionPlainText(input.commentBody),
      "",
      `Open: ${input.link}`,
    ].join("\n"),
  }
}

/**
 * Sends via Resend when apiKey + from are set (env or overrides).
 * Returns the outcome for notifications.emailStatus.
 */
export async function sendViaResend(
  payload: MentionEmailPayload,
  fetchImpl: typeof fetch = fetch,
  config: ResendConfig = {},
): Promise<"sent" | "skipped" | "failed"> {
  // Prefer explicit overrides (including undefined) so unit tests never touch
  // server-only env; fall back to env only when the key was omitted.
  const apiKey = "apiKey" in config ? config.apiKey : env.RESEND_API_KEY
  const from = "from" in config ? config.from : env.EMAIL_FROM
  if (!apiKey || !from) return "skipped"
  try {
    const res = await fetchImpl("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [payload.to],
        subject: payload.subject,
        text: payload.text,
      }),
    })
    return res.ok ? "sent" : "failed"
  } catch {
    return "failed"
  }
}

/**
 * Deliver pending mention emails. Prefer Odoo ERP mail (email bind), then
 * Resend, else skip (in-app only).
 */
export async function deliverMentionEmails(
  db: Db,
  notificationIds: string[],
  options?: {
    fetchImpl?: typeof fetch
    baseUrl?: string
    resend?: ResendConfig
    odoo?: OdooMailConfig
  },
): Promise<void> {
  if (notificationIds.length === 0) return
  const base =
    options?.baseUrl ?? env.BASE_URL ?? "https://rakugaki.konaconsulting.co"
  const fetchImpl = options?.fetchImpl ?? fetch

  const pending = await db
    .select({
      id: notifications.id,
      toEmail: users.email,
      drawingName: drawings.name,
      drawingId: notifications.drawingId,
      body: comments.body,
      actorId: notifications.actorId,
    })
    .from(notifications)
    .innerJoin(users, eq(users.id, notifications.userId))
    .innerJoin(drawings, eq(drawings.id, notifications.drawingId))
    .innerJoin(comments, eq(comments.id, notifications.commentId))
    .where(inArray(notifications.id, notificationIds))

  const actorIds = [
    ...new Set(pending.map((r) => r.actorId).filter(Boolean) as string[]),
  ]
  const actors =
    actorIds.length === 0
      ? []
      : await db
          .select({ id: users.id, name: users.name, email: users.email })
          .from(users)
          .where(inArray(users.id, actorIds))
  const actorById = new Map(actors.map((a) => [a.id, a]))
  const preferOdoo = odooMailConfigured(options?.odoo ?? {})

  for (const row of pending) {
    const actor = row.actorId ? actorById.get(row.actorId) : undefined
    const actorName = actor ? userDisplayName(actor) : "Someone"
    const { subject, text } = buildMentionEmail({
      actorName,
      drawingName: row.drawingName,
      commentBody: row.body,
      link: `${base.replace(/\/$/, "")}/draw/${row.drawingId}`,
    })
    const payload = { to: row.toEmail, subject, text }
    let status: "sent" | "skipped" | "failed"
    if (preferOdoo) {
      status = await sendViaOdoo(payload, fetchImpl, options?.odoo)
      // If Odoo was configured but failed, do not silently fall through to
      // Resend in the same turn — ops should fix ERP mail.
    } else {
      status = await sendViaResend(payload, fetchImpl, options?.resend)
    }
    await db
      .update(notifications)
      .set({ emailStatus: status })
      .where(eq(notifications.id, row.id))
  }
}
