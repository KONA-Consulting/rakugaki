/**
 * Send transactional mail through Kona Odoo ERP (mail.mail + SMTP).
 * Recipients are bound by email: Rakugaki user.email → mail.email_to
 * (same address as res.users when the person is on ERP).
 */

import { env } from "@/env"
import type { MentionEmailPayload } from "./email"

export type OdooMailConfig = {
  url?: string
  db?: string
  username?: string
  apiKey?: string
  password?: string
}

type JsonRpcResult = {
  jsonrpc?: string
  id?: number | null
  result?: unknown
  error?: { message?: string; data?: { message?: string } }
}

function resolveConfig(config: OdooMailConfig = {}): {
  url: string
  db: string
  username: string
  secret: string
} | null {
  // Empty config → live env. Any passed object is a full override (tests / callers)
  // so we never touch server-only env from vitest’s client context.
  const fromEnv = Object.keys(config).length === 0
  const urlRaw = fromEnv ? env.ODOO_URL : config.url
  const db = fromEnv ? env.ODOO_DB : config.db
  const username = fromEnv ? env.ODOO_USERNAME : config.username
  const secret = fromEnv
    ? env.ODOO_API_KEY || env.ODOO_PASSWORD
    : config.apiKey || config.password
  const url = urlRaw?.replace(/\/$/, "")
  if (!url || !db || !username || !secret) return null
  return { url, db, username, secret }
}

/** Authenticate → uid. Uses common service. */
async function authenticate(
  cfg: { url: string; db: string; username: string; secret: string },
  fetchImpl: typeof fetch,
): Promise<number> {
  const res = await fetchImpl(`${cfg.url}/jsonrpc`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      jsonrpc: "2.0",
      method: "call",
      params: {
        service: "common",
        method: "authenticate",
        args: [cfg.db, cfg.username, cfg.secret, {}],
      },
      id: 1,
    }),
  })
  if (!res.ok) throw new Error(`Odoo auth HTTP ${res.status}`)
  const body = (await res.json()) as JsonRpcResult
  if (body.error || !body.result || body.result === false) {
    throw new Error(
      body.error?.data?.message || body.error?.message || "Odoo auth failed",
    )
  }
  return body.result as number
}

async function executeKw(
  cfg: { url: string; db: string; username: string; secret: string },
  uid: number,
  model: string,
  method: string,
  args: unknown[],
  kwargs: Record<string, unknown>,
  fetchImpl: typeof fetch,
): Promise<unknown> {
  const res = await fetchImpl(`${cfg.url}/jsonrpc`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      jsonrpc: "2.0",
      method: "call",
      params: {
        service: "object",
        method: "execute_kw",
        args: [cfg.db, uid, cfg.secret, model, method, args, kwargs],
      },
      id: Date.now(),
    }),
  })
  if (!res.ok) throw new Error(`Odoo execute_kw HTTP ${res.status}`)
  const body = (await res.json()) as JsonRpcResult
  if (body.error) {
    throw new Error(
      body.error.data?.message || body.error.message || "Odoo execute_kw error",
    )
  }
  return body.result
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
}

export function mentionBodyHtml(text: string): string {
  return escapeHtml(text).replace(/\n/g, "<br/>")
}

/**
 * Creates mail.mail and calls send(). Skips when Odoo env is incomplete.
 */
export async function sendViaOdoo(
  payload: MentionEmailPayload,
  fetchImpl: typeof fetch = fetch,
  config: OdooMailConfig = {},
): Promise<"sent" | "skipped" | "failed"> {
  const cfg = resolveConfig(config)
  if (!cfg) return "skipped"
  try {
    const uid = await authenticate(cfg, fetchImpl)
    const vals: Record<string, unknown> = {
      subject: payload.subject,
      body_html: mentionBodyHtml(payload.text),
      email_to: payload.to,
      auto_delete: true,
    }
    // Soft bind: if ERP has an active user with this login/email, attach partner.
    const users = (await executeKw(
      cfg,
      uid,
      "res.users",
      "search_read",
      [
        [
          ["active", "=", true],
          "|",
          ["login", "=ilike", payload.to],
          ["email", "=ilike", payload.to],
        ],
      ],
      { fields: ["partner_id"], limit: 1 },
      fetchImpl,
    )) as Array<{ partner_id?: [number, string] }>
    const partnerId = users[0]?.partner_id?.[0]
    if (partnerId) {
      vals.recipient_ids = [[6, 0, [partnerId]]]
    }
    const mailId = (await executeKw(
      cfg,
      uid,
      "mail.mail",
      "create",
      [vals],
      {},
      fetchImpl,
    )) as number
    await executeKw(cfg, uid, "mail.mail", "send", [[mailId]], {}, fetchImpl)
    return "sent"
  } catch (error) {
    console.warn("[rakugaki] Odoo mail send failed", error)
    return "failed"
  }
}

export function odooMailConfigured(config: OdooMailConfig = {}): boolean {
  return resolveConfig(config) !== null
}
