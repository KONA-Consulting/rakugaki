import { expect, test, vi } from "vitest"
import {
  mentionBodyHtml,
  odooMailConfigured,
  sendViaOdoo,
} from "./odoo-mail"

test("odooMailConfigured needs url db user and secret", () => {
  expect(
    odooMailConfigured({
      url: undefined,
      db: undefined,
      username: undefined,
      apiKey: undefined,
      password: undefined,
    }),
  ).toBe(false)
  expect(
    odooMailConfigured({
      url: "https://erp.example.com",
      db: "db",
      username: "bot",
      apiKey: "key",
    }),
  ).toBe(true)
})

test("mentionBodyHtml escapes and breaks lines", () => {
  expect(mentionBodyHtml('Hi <b>x</b>\nline')).toBe(
    "Hi &lt;b&gt;x&lt;/b&gt;<br/>line",
  )
})

test("sendViaOdoo skips when config incomplete", async () => {
  const fetchImpl = vi.fn()
  await expect(
    sendViaOdoo(
      { to: "a@b.co", subject: "s", text: "t" },
      fetchImpl as unknown as typeof fetch,
      { url: undefined, db: "x", username: "u", apiKey: undefined, password: undefined },
    ),
  ).resolves.toBe("skipped")
  expect(fetchImpl).not.toHaveBeenCalled()
})

test("sendViaOdoo authenticates, creates mail.mail, and sends", async () => {
  const fetchImpl = vi
    .fn()
    // authenticate
    .mockResolvedValueOnce({
      ok: true,
      json: async () => ({ result: 7 }),
    })
    // search_read users
    .mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        result: [{ partner_id: [42, "Bo"] }],
      }),
    })
    // create mail
    .mockResolvedValueOnce({
      ok: true,
      json: async () => ({ result: 99 }),
    })
    // send
    .mockResolvedValueOnce({
      ok: true,
      json: async () => ({ result: true }),
    })

  await expect(
    sendViaOdoo(
      { to: "bo@konaconsulting.co", subject: "Hi", text: "Body\nline" },
      fetchImpl as unknown as typeof fetch,
      {
        url: "https://erp.example.com",
        db: "kona_consulting_official",
        username: "rakugaki-bot",
        apiKey: "secret",
      },
    ),
  ).resolves.toBe("sent")

  expect(fetchImpl).toHaveBeenCalledTimes(4)
  const createBody = JSON.parse(
    (fetchImpl.mock.calls[2][1] as RequestInit).body as string,
  )
  expect(createBody.params.args[3]).toBe("mail.mail")
  expect(createBody.params.args[4]).toBe("create")
  const vals = createBody.params.args[5][0]
  expect(vals.email_to).toBe("bo@konaconsulting.co")
  expect(vals.recipient_ids).toEqual([[6, 0, [42]]])
  expect(vals.body_html).toContain("<br/>")
})

test("sendViaOdoo returns failed when auth fails", async () => {
  const fetchImpl = vi.fn().mockResolvedValue({
    ok: true,
    json: async () => ({ result: false }),
  })
  await expect(
    sendViaOdoo(
      { to: "a@b.co", subject: "s", text: "t" },
      fetchImpl as unknown as typeof fetch,
      {
        url: "https://erp.example.com",
        db: "db",
        username: "u",
        apiKey: "bad",
      },
    ),
  ).resolves.toBe("failed")
})
