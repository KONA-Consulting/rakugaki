import { m } from "@/paraglide/messages"
import {
  AnnouncementDialogShell,
  AnnouncementPrimaryButton,
  KONA_RED,
} from "./AnnouncementDialogShell"

type Props = {
  open: boolean
  onComplete: () => void
}

/**
 * First-login welcome. Completing it unlocks FirstVisitTour.
 */
export function OnboardingDialog({ open, onComplete }: Props) {
  return (
    <AnnouncementDialogShell
      open={open}
      onClose={onComplete}
      title={m.welcome_title()}
      srDescription={m.welcome_lead()}
      footer={
        <AnnouncementPrimaryButton
          onClick={onComplete}
          data-testid="welcome-got-it"
        >
          {m.welcome_cta()}
        </AnnouncementPrimaryButton>
      }
    >
      <div className="text-muted-foreground space-y-3 text-[13px] leading-relaxed">
        <p>{m.welcome_lead()}</p>
        <ul className="space-y-2">
          {[
            m.welcome_bullet_spaces(),
            m.welcome_bullet_comments(),
            m.welcome_bullet_assistants(),
            m.welcome_bullet_handwriting(),
            m.welcome_bullet_import(),
          ].map((line) => (
            <li key={line} className="flex gap-2.5">
              <span
                className="mt-1.5 size-1.5 shrink-0 rounded-full"
                style={{ backgroundColor: KONA_RED }}
                aria-hidden
              />
              <span>{line}</span>
            </li>
          ))}
        </ul>
      </div>
    </AnnouncementDialogShell>
  )
}
