import { ParaglideMessage } from "@inlang/paraglide-js-react"
import { useNavigate } from "@tanstack/react-router"
import { Folder, Lock, Plus, Users } from "lucide-react"
import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react"
import { toast } from "sonner"
import { HintKey } from "@/components/key-hint"
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog"
import type { Space } from "@/db/schema"
import { useCreateDrawing } from "@/features/drawings/mutations"
import { useCreateFolder } from "@/features/folders/mutations"
import { useBrowsedSpace } from "@/features/spaces/browse"
import {
  type TemplateId,
  TEMPLATE_IDS,
} from "@/features/templates/catalog"
import { cn } from "@/lib/utils"
import { m } from "@/paraglide/messages"
import { useActiveSpace } from "./ActiveSpace"

export type FolderScope = { id: string; name: string }

// `space` picks where a root-level item lands; without it, the space being
// browsed. Inside a folder the server uses the folder's space instead.
export type CreateTarget =
  | { kind: "drawing"; folder?: FolderScope | null; space?: Space }
  | { kind: "folder"; space?: Space }

type CreateDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  target: CreateTarget
}

const TEMPLATE_LABEL: Record<TemplateId, () => string> = {
  blank: m.template_blank,
  workshop: m.template_workshop,
  architecture: m.template_architecture,
  meeting: m.template_meeting,
  pitch: m.template_pitch,
  retro: m.template_retro,
  user_journey: m.template_user_journey,
}

export function CreateDialog({
  open,
  onOpenChange,
  target,
}: CreateDialogProps) {
  const navigate = useNavigate()
  const createDrawingMutation = useCreateDrawing()
  const createFolderMutation = useCreateFolder()
  const browsedSpace = useBrowsedSpace()
  const shownSpace = target.space ?? browsedSpace
  const space = shownSpace ?? "private"
  const [name, setName] = useState("")
  const [templateId, setTemplateId] = useState<TemplateId>("blank")
  // Synchronous guard against a double Enter racing ahead of isPending's
  // re-render (same pattern the inline folder row used).
  const submittedRef = useRef(false)

  const isPending =
    createDrawingMutation.isPending || createFolderMutation.isPending

  // The provider keeps this component mounted across opens — reset on every
  // open so a previously created name can't leak into the next session
  useEffect(() => {
    if (open) {
      setName("")
      setTemplateId("blank")
    }
  }, [open])

  const submit = async () => {
    const trimmed = name.trim()
    if (!trimmed || submittedRef.current) return
    submittedRef.current = true
    try {
      if (target.kind === "drawing") {
        const id = await createDrawingMutation.mutateAsync({
          data: {
            name: trimmed,
            folderId: target.folder?.id ?? null,
            space,
            templateId,
          },
        })
        onOpenChange(false)
        navigate({ to: "/draw/$id", params: { id } })
      } else {
        await createFolderMutation.mutateAsync({
          data: { name: trimmed, parentId: null, space },
        })
        onOpenChange(false)
      }
    } catch {
      // Keep the dialog open so the typed name isn't lost
      toast.error(
        target.kind === "drawing"
          ? m.create_drawing_failed()
          : m.create_folder_failed(),
      )
    } finally {
      submittedRef.current = false
    }
  }

  const folder = target.kind === "drawing" ? (target.folder ?? null) : null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="top-[30%] translate-y-0 gap-0 overflow-hidden p-0 sm:max-w-md"
      >
        <DialogTitle className="sr-only">
          {target.kind === "drawing"
            ? m.create_drawing_title()
            : m.create_folder_title()}
        </DialogTitle>
        <div className="m-2 flex items-center gap-2.5 rounded-md bg-well px-3 py-2.5 shadow-well">
          <Plus className="h-4 w-4 shrink-0 text-iris" strokeWidth={2.5} />
          <input
            // The whole dialog exists to type a name into — focus it on open
            autoFocus
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault()
                submit()
              }
            }}
            disabled={isPending}
            placeholder={
              target.kind === "drawing"
                ? m.create_drawing_placeholder()
                : m.create_folder_placeholder()
            }
            className="flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground/60 disabled:opacity-50"
          />
        </div>
        {target.kind === "drawing" && (
          <div className="space-y-2 border-t border-hairline px-4 py-3">
            <p className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
              {m.template_picker_label()}
            </p>
            <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
              {TEMPLATE_IDS.map((id) => {
                const selected = templateId === id
                return (
                  <button
                    key={id}
                    type="button"
                    disabled={isPending}
                    onClick={() => setTemplateId(id)}
                    className={cn(
                      "rounded-md border px-2 py-2 text-left text-[12px] leading-snug transition-colors",
                      selected
                        ? "border-iris bg-iris-muted/60 text-foreground"
                        : "border-border/60 text-muted-foreground hover:border-border hover:text-foreground",
                    )}
                  >
                    {TEMPLATE_LABEL[id]()}
                  </button>
                )
              })}
            </div>
          </div>
        )}
        <div className="flex items-center justify-between border-t border-hairline bg-muted/40 px-4 py-2">
          {folder ? (
            <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Folder className="h-3 w-3 shrink-0 fill-iris/70 text-iris" />
              {m.create_in_folder({ name: folder.name })}
            </span>
          ) : shownSpace ? (
            <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
              {shownSpace === "team" ? (
                <Users className="h-3 w-3 shrink-0 text-iris" />
              ) : (
                <Lock className="h-3 w-3 shrink-0 text-iris" />
              )}
              {shownSpace === "team"
                ? m.create_in_team()
                : m.create_in_private()}
            </span>
          ) : (
            <span className="text-xs text-muted-foreground/60">
              {target.kind === "drawing"
                ? m.create_new_drawing()
                : m.create_new_folder()}
            </span>
          )}
          <span className="flex items-center gap-1 text-xs text-muted-foreground/60">
            <ParaglideMessage
              message={m.create_hint}
              markup={{ key: HintKey }}
            />
          </span>
        </div>
      </DialogContent>
    </Dialog>
  )
}

type CreateDialogContextValue = {
  /** Without a space, creates in the sidebar's active space. */
  openCreateDrawingDialog: (folder?: FolderScope, space?: Space) => void
  openCreateFolderDialog: (space?: Space) => void
}

const CreateDialogContext = createContext<CreateDialogContextValue | null>(null)

export function CreateDialogProvider({ children }: { children: ReactNode }) {
  const { activeSpace } = useActiveSpace()
  // While Team is hidden there is one space, so the dialog names none.
  const inSpace = useCallback(
    (space?: Space) => (activeSpace ? (space ?? activeSpace) : undefined),
    [activeSpace],
  )
  const [open, setOpen] = useState(false)
  // Kept across close so the content doesn't flip during the exit animation
  const [target, setTarget] = useState<CreateTarget>({ kind: "drawing" })

  const openCreateDrawingDialog = useCallback(
    (folder?: FolderScope, space?: Space) => {
      setTarget({
        kind: "drawing",
        folder: folder ?? null,
        space: inSpace(space),
      })
      setOpen(true)
    },
    [inSpace],
  )

  const openCreateFolderDialog = useCallback(
    (space?: Space) => {
      setTarget({ kind: "folder", space: inSpace(space) })
      setOpen(true)
    },
    [inSpace],
  )

  return (
    <CreateDialogContext.Provider
      value={{ openCreateDrawingDialog, openCreateFolderDialog }}
    >
      {children}
      <CreateDialog open={open} onOpenChange={setOpen} target={target} />
    </CreateDialogContext.Provider>
  )
}

export function useCreateDialog() {
  const ctx = useContext(CreateDialogContext)
  if (!ctx)
    throw new Error("useCreateDialog must be used within CreateDialogProvider")
  return ctx
}
