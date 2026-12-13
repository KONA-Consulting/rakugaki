import { FileUp } from "lucide-react"
import { useRef } from "react"
import type { Space } from "@/db/schema"
import { useImportDrawingFiles } from "@/features/drawings/import-files"
import { cn } from "@/lib/utils"
import { m } from "@/paraglide/messages"

type Props = {
  space?: Space | null
  folderId?: string | null
  className?: string
  /** sidebar = full-width quiet button; link = text-style CTA for empty states */
  variant?: "sidebar" | "link" | "keycap"
}

/**
 * Opens a multi-file picker for .excalidraw / scene PNG+SVG and imports into
 * the given space (default Private root). Same pipeline as Settings → Import.
 */
export function ImportExcalidrawButton({
  space = "private",
  folderId = null,
  className,
  variant = "sidebar",
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null)
  const importFiles = useImportDrawingFiles()
  const target = { folderId: folderId ?? null, space: space ?? "private" }

  const onPicked = (files: File[]) => {
    if (files.length === 0) return
    void importFiles(files, target)
  }

  const input = (
    <input
      ref={inputRef}
      type="file"
      multiple
      accept=".excalidraw,.json,.png,.svg"
      className="sr-only"
      onChange={(e) => {
        onPicked([...(e.currentTarget.files ?? [])])
        e.currentTarget.value = ""
      }}
    />
  )

  if (variant === "link") {
    return (
      <button
        type="button"
        className={cn(
          "inline-flex items-center gap-1.5 text-[13px] font-medium text-iris transition-colors duration-150 hover:text-iris-strong",
          className,
        )}
        onClick={() => inputRef.current?.click()}
      >
        {input}
        <FileUp className="h-3.5 w-3.5" strokeWidth={2.5} />
        {m.sidebar_import_excalidraw()}
      </button>
    )
  }

  return (
    <button
      type="button"
      data-tour="import-excalidraw"
      className={cn(
        variant === "keycap"
          ? "flex items-center gap-1.5 px-3.5 py-2 text-[13px] font-medium"
          : "flex w-full items-center justify-center gap-1.5 rounded-md px-2 py-1.5 text-[12px] font-medium text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-foreground focus-visible:bg-sidebar-accent focus-visible:outline-none",
        className,
      )}
      onClick={() => inputRef.current?.click()}
    >
      {input}
      <FileUp className="h-3 w-3 shrink-0" strokeWidth={2.5} />
      {m.sidebar_import_excalidraw()}
    </button>
  )
}
