import { afterEach, beforeEach, expect, test } from "vitest"
import {
  markOnboardingDone,
  markReleaseSeen,
  readOnboarding,
  readWhatsNew,
  shouldShowWhatsNew,
  WHATS_NEW_COOLDOWN_MS,
  type WhatsNewPayload,
} from "./storage"

const release: WhatsNewPayload = {
  id: "2026-12-12",
  title: "What’s new",
  date: "2026-12-12",
  bullets: ["One"],
}

beforeEach(() => {
  localStorage.clear()
})

afterEach(() => {
  localStorage.clear()
})

test("onboarding starts unset and completes with a local date", () => {
  expect(readOnboarding("u1")).toBeNull()
  markOnboardingDone("u1", "2026-12-10")
  expect(readOnboarding("u1")).toEqual({
    done: true,
    completedDate: "2026-12-10",
  })
})

test("whats new waits until the calendar day after onboarding", () => {
  const onboarding = markOnboardingDone("u1", "2026-12-10")
  const whatsNew = readWhatsNew("u1")
  expect(
    shouldShowWhatsNew({
      release,
      onboarding,
      whatsNew,
      now: new Date("2026-12-10T18:00:00"),
    }),
  ).toBe(false)
  expect(
    shouldShowWhatsNew({
      release,
      onboarding,
      whatsNew,
      now: new Date("2026-12-11T09:00:00"),
    }),
  ).toBe(true)
})

test("dismissing a release id never shows that id again", () => {
  const onboarding = markOnboardingDone("u1", "2026-12-01")
  markReleaseSeen("u1", "2026-12-12", new Date("2026-12-11T12:00:00Z"))
  expect(
    shouldShowWhatsNew({
      release,
      onboarding,
      whatsNew: readWhatsNew("u1"),
      now: new Date("2026-12-20T12:00:00Z"),
    }),
  ).toBe(false)
})

test("cooldown blocks a different unseen release for two days", () => {
  const onboarding = markOnboardingDone("u1", "2026-12-01")
  markReleaseSeen("u1", "2026-12-01", new Date("2026-12-10T12:00:00Z"))
  const next: WhatsNewPayload = { ...release, id: "2026-12-12" }
  const shownAt = new Date("2026-12-10T12:00:00Z")
  expect(
    shouldShowWhatsNew({
      release: next,
      onboarding,
      whatsNew: readWhatsNew("u1"),
      now: new Date(shownAt.getTime() + WHATS_NEW_COOLDOWN_MS - 1000),
    }),
  ).toBe(false)
  expect(
    shouldShowWhatsNew({
      release: next,
      onboarding,
      whatsNew: readWhatsNew("u1"),
      now: new Date(shownAt.getTime() + WHATS_NEW_COOLDOWN_MS + 1000),
    }),
  ).toBe(true)
})

test("without onboarding, whats new never shows", () => {
  expect(
    shouldShowWhatsNew({
      release,
      onboarding: null,
      whatsNew: { seenIds: [], lastShownAt: null },
      now: new Date("2026-12-20"),
    }),
  ).toBe(false)
})
