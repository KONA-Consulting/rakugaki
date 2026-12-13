import { expect, test, vi } from "vitest"
import { buildMentionEmail, sendViaResend } from "./email"

test("buildMentionEmail uses plain @Name text", () => {
  const mail = buildMentionEmail({
    actorName: "Ada",
    drawingName: "Board",
    commentBody: "Hey @[Bo](user:bo) look",
    link: "https://example.com/draw/1",
  })
  expect(mail.subject).toBe("Ada mentioned you on Board")
  expect(mail.text).toContain("Hey @Bo look")
  expect(mail.text).toContain("https://example.com/draw/1")
  expect(mail.text).not.toContain("user:bo")
})

test("sendViaResend skips when credentials missing", async () => {
  const fetchImpl = vi.fn()
  await expect(
    sendViaResend(
      { to: "a@b.co", subject: "s", text: "t" },
      fetchImpl as unknown as typeof fetch,
      { apiKey: undefined, from: undefined },
    ),
  ).resolves.toBe("skipped")
  expect(fetchImpl).not.toHaveBeenCalled()
})

test("sendViaResend posts to Resend when configured", async () => {
  const fetchImpl = vi.fn().mockResolvedValue({ ok: true })
  await expect(
    sendViaResend(
      { to: "bo@example.com", subject: "Hi", text: "Body" },
      fetchImpl as unknown as typeof fetch,
      { apiKey: "re_test", from: "Rakugaki <rakugaki@konaconsulting.co>" },
    ),
  ).resolves.toBe("sent")
  expect(fetchImpl).toHaveBeenCalledWith(
    "https://api.resend.com/emails",
    expect.objectContaining({
      method: "POST",
      headers: expect.objectContaining({
        Authorization: "Bearer re_test",
      }),
    }),
  )
})

test("sendViaResend returns failed when Resend errors", async () => {
  const fetchImpl = vi.fn().mockResolvedValue({ ok: false })
  await expect(
    sendViaResend(
      { to: "bo@example.com", subject: "Hi", text: "Body" },
      fetchImpl as unknown as typeof fetch,
      { apiKey: "re_test", from: "Rakugaki <x@y.co>" },
    ),
  ).resolves.toBe("failed")
})
