import { useCallback, useMemo, useState } from "react"
import {
  isOnboardingComplete,
  markOnboardingDone,
  markReleaseSeen,
  readOnboarding,
  readWhatsNew,
  shouldShowWhatsNew,
} from "./storage"
import { whatsNewRelease as release } from "./whats-new"

/**
 * Gates Welcome + What’s new. FirstVisitTour should stay hidden while
 * onboarding is open (`showOnboarding`).
 */
export function useAnnouncements(userId: string) {
  const [tick, setTick] = useState(0)
  const refresh = useCallback(() => setTick((n) => n + 1), [])

  const onboarding = useMemo(
    () => readOnboarding(userId),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- tick forces re-read
    [userId, tick],
  )
  const whatsNew = useMemo(
    () => readWhatsNew(userId),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [userId, tick],
  )

  const onboardingDone = onboarding !== null
  const showOnboarding = !onboardingDone

  const showWhatsNew =
    !showOnboarding &&
    shouldShowWhatsNew({
      release,
      onboarding,
      whatsNew,
    })

  const completeOnboarding = useCallback(() => {
    markOnboardingDone(userId)
    refresh()
  }, [userId, refresh])

  const dismissWhatsNew = useCallback(() => {
    markReleaseSeen(userId, release.id)
    refresh()
  }, [userId, refresh])

  return {
    release,
    onboardingDone,
    showOnboarding,
    showWhatsNew,
    completeOnboarding,
    dismissWhatsNew,
  }
}

export { isOnboardingComplete, release as currentWhatsNewRelease }
export type { WhatsNewPayload } from "./storage"
