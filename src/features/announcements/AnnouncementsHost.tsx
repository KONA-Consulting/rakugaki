import { OnboardingDialog } from "./OnboardingDialog"
import { useAnnouncements } from "./useAnnouncements"
import { WhatsNewDialog } from "./WhatsNewDialog"

/**
 * Mount above FirstVisitTour. Tour should also check onboarding storage
 * (or `onboardingDone`) so it never stacks with Welcome.
 */
export function AnnouncementsHost({ userId }: { userId: string }) {
  const {
    release,
    showOnboarding,
    showWhatsNew,
    completeOnboarding,
    dismissWhatsNew,
  } = useAnnouncements(userId)

  return (
    <>
      <OnboardingDialog open={showOnboarding} onComplete={completeOnboarding} />
      <WhatsNewDialog
        open={showWhatsNew}
        release={release}
        onDismiss={dismissWhatsNew}
      />
    </>
  )
}
