/** localStorage helpers for Welcome + What’s new (per browser, per user). */

export type OnboardingState = {
  done: true
  completedDate: string // YYYY-MM-DD local calendar
}

export type WhatsNewState = {
  seenIds: string[]
  lastShownAt: string | null // ISO
}

const MS_PER_DAY = 24 * 60 * 60 * 1000
export const WHATS_NEW_COOLDOWN_MS = 2 * MS_PER_DAY

export function onboardingKey(userId: string) {
  return `rakugaki:onboarding:${userId}`
}

export function whatsNewKey(userId: string) {
  return `rakugaki:whats-new:${userId}`
}

export function localDateString(d = new Date()): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, "0")
  const day = String(d.getDate()).padStart(2, "0")
  return `${y}-${m}-${day}`
}

function safeGet(key: string): string | null {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

function safeSet(key: string, value: string) {
  try {
    localStorage.setItem(key, value)
  } catch {
    // privacy modes — treat as no-op; gates fail closed for onboarding
  }
}

export function readOnboarding(userId: string): OnboardingState | null {
  const raw = safeGet(onboardingKey(userId))
  if (!raw) return null
  try {
    const parsed = JSON.parse(raw) as Partial<OnboardingState>
    if (parsed?.done === true && typeof parsed.completedDate === "string") {
      return { done: true, completedDate: parsed.completedDate }
    }
  } catch {}
  // Legacy plain "done"
  if (raw === "done") {
    return { done: true, completedDate: localDateString() }
  }
  return null
}

export function isOnboardingComplete(userId: string): boolean {
  return readOnboarding(userId) !== null
}

export function markOnboardingDone(
  userId: string,
  completedDate = localDateString(),
): OnboardingState {
  const state: OnboardingState = { done: true, completedDate }
  safeSet(onboardingKey(userId), JSON.stringify(state))
  return state
}

export function readWhatsNew(userId: string): WhatsNewState {
  const raw = safeGet(whatsNewKey(userId))
  if (!raw) return { seenIds: [], lastShownAt: null }
  try {
    const parsed = JSON.parse(raw) as Partial<WhatsNewState>
    return {
      seenIds: Array.isArray(parsed.seenIds)
        ? parsed.seenIds.filter((x): x is string => typeof x === "string")
        : [],
      lastShownAt:
        typeof parsed.lastShownAt === "string" ? parsed.lastShownAt : null,
    }
  } catch {
    return { seenIds: [], lastShownAt: null }
  }
}

export function markReleaseSeen(
  userId: string,
  releaseId: string,
  at = new Date(),
): WhatsNewState {
  const prev = readWhatsNew(userId)
  const seenIds = prev.seenIds.includes(releaseId)
    ? prev.seenIds
    : [...prev.seenIds, releaseId]
  const state: WhatsNewState = {
    seenIds,
    lastShownAt: at.toISOString(),
  }
  safeSet(whatsNewKey(userId), JSON.stringify(state))
  return state
}

export type WhatsNewPayload = {
  id: string
  title: string
  date: string
  bullets: string[]
}

/**
 * Pure gate: should we show What’s new for this release?
 * Callers pass “now” for tests.
 */
export function shouldShowWhatsNew(opts: {
  release: WhatsNewPayload
  onboarding: OnboardingState | null
  whatsNew: WhatsNewState
  now?: Date
}): boolean {
  const { release, onboarding, whatsNew } = opts
  const now = opts.now ?? new Date()
  if (!onboarding) return false
  if (whatsNew.seenIds.includes(release.id)) return false
  if (whatsNew.lastShownAt) {
    const last = Date.parse(whatsNew.lastShownAt)
    if (!Number.isNaN(last) && now.getTime() - last < WHATS_NEW_COOLDOWN_MS) {
      return false
    }
  }
  // New users: earliest next calendar day after onboarding
  const today = localDateString(now)
  if (today <= onboarding.completedDate) return false
  return true
}
