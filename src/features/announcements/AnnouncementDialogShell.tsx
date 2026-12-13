import type { ComponentProps, ReactNode } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog"
import { cn } from "@/lib/utils"

const KONA_RED = "#8B0003"
const KONA_NAVY = "#0B1F3A"

type Props = {
  open: boolean
  onClose: () => void
  /** Body title under the brand strip (e.g. Welcome / What’s new). */
  title: string
  /** Optional muted line under title (e.g. ship date). */
  subtitle?: string
  children: ReactNode
  footer: ReactNode
  contentClassName?: string
  /** Visually hidden description for a11y when subtitle is unused. */
  srDescription?: string
}

/**
 * Shared chrome for Welcome + What’s new — Kona red header, navy CTAs in footer.
 */
export function AnnouncementDialogShell({
  open,
  onClose,
  title,
  subtitle,
  children,
  footer,
  contentClassName,
  srDescription,
}: Props) {
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) onClose()
      }}
    >
      <DialogContent
        showCloseButton={false}
        className={cn(
          "gap-0 overflow-hidden p-0 sm:max-w-lg",
          contentClassName,
        )}
      >
        <div
          className="relative px-6 py-5 text-white"
          style={{ backgroundColor: KONA_RED }}
        >
          <button
            type="button"
            onClick={onClose}
            className="absolute top-3.5 right-3.5 rounded-xs p-1 text-white/80 transition-opacity hover:text-white hover:opacity-100"
            aria-label="Close"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="size-4"
              aria-hidden
            >
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
          <p className="text-[15px] font-semibold tracking-[-0.02em]">
            KONA Rakugaki
          </p>
          <p
            lang="ja"
            className="mt-0.5 text-[12px] font-normal tracking-wide text-white/75"
          >
            らくがき
          </p>
        </div>

        <div className="space-y-4 px-6 pt-5 pb-2">
          <div className="space-y-1">
            <DialogTitle
              className="text-[16px] font-semibold tracking-[-0.02em]"
              style={{ color: KONA_NAVY }}
            >
              {title}
            </DialogTitle>
            {subtitle ? (
              <DialogDescription className="text-muted-foreground text-[13px]">
                {subtitle}
              </DialogDescription>
            ) : (
              <DialogDescription className="sr-only">
                {srDescription ?? title}
              </DialogDescription>
            )}
          </div>
          {children}
        </div>

        <div className="flex flex-col-reverse gap-3 px-6 pt-2 pb-5 sm:flex-row sm:items-center sm:justify-end">
          {footer}
        </div>
      </DialogContent>
    </Dialog>
  )
}

export function AnnouncementPrimaryButton({
  children,
  onClick,
  ...rest
}: ComponentProps<"button">) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex h-9 items-center justify-center rounded-md px-4 text-sm font-medium text-white transition-colors hover:opacity-95 active:scale-[0.98]"
      style={{ backgroundColor: KONA_NAVY }}
      {...rest}
    >
      {children}
    </button>
  )
}

export { KONA_RED, KONA_NAVY }
