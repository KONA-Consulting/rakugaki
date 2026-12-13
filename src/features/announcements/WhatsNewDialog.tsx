import { m } from "@/paraglide/messages"
import type { WhatsNewPayload } from "./storage"
import {
  AnnouncementDialogShell,
  AnnouncementPrimaryButton,
  KONA_RED,
} from "./AnnouncementDialogShell"

type Props = {
  open: boolean
  release: WhatsNewPayload
  onDismiss: () => void
}

function stripMdBold(text: string) {
  return text.replace(/\*\*([^*]+)\*\*/g, "$1")
}

/**
 * Release notes modal. Any dismiss marks this release id as seen.
 */
export function WhatsNewDialog({ open, release, onDismiss }: Props) {
  return (
    <AnnouncementDialogShell
      open={open}
      onClose={onDismiss}
      title={m.whats_new_title()}
      subtitle={m.whats_new_date({ date: release.date })}
      footer={
        <>
          <label className="text-muted-foreground mr-auto flex items-center gap-2 text-[12px]">
            <input
              type="checkbox"
              className="size-3.5"
              style={{ accentColor: KONA_RED }}
              onChange={(e) => {
                if (e.target.checked) onDismiss()
              }}
              data-testid="whats-new-dont-remind"
            />
            {m.whats_new_dont_remind()}
          </label>
          <AnnouncementPrimaryButton
            onClick={onDismiss}
            data-testid="whats-new-got-it"
          >
            {m.whats_new_cta()}
          </AnnouncementPrimaryButton>
        </>
      }
    >
      <ul className="text-muted-foreground space-y-2 text-[13px] leading-relaxed">
        {release.bullets.map((b) => (
          <li key={b} className="flex gap-2.5">
            <span
              className="mt-1.5 size-1.5 shrink-0 rounded-full"
              style={{ backgroundColor: KONA_RED }}
              aria-hidden
            />
            <span>{stripMdBold(b)}</span>
          </li>
        ))}
      </ul>
    </AnnouncementDialogShell>
  )
}
