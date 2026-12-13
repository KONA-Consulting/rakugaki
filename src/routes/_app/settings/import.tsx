import { createFileRoute } from "@tanstack/react-router"
import { useDocumentTitle } from "@/lib/document-title"
import { m } from "@/paraglide/messages"
import { ImportFilesSection } from "./-components/ImportFilesSection"
import { ImportSection } from "./-components/ImportSection"

// Open to every member: each one imports their own Excalidraw+ scenes.
export const Route = createFileRoute("/_app/settings/import")({
  component: ImportPage,
})

function ImportPage() {
  useDocumentTitle(m.settings_nav_import(), { chrome: true })
  return (
    <div className="flex flex-col gap-8">
      <ImportFilesSection />
      <details className="group max-w-md rounded-md border border-border/70 open:pb-4">
        <summary className="cursor-pointer list-none px-4 py-3 text-sm font-medium text-foreground marker:content-none [&::-webkit-details-marker]:hidden">
          <span className="flex items-center justify-between gap-2">
            <span>
              {m.settings_import_title()}{" "}
              <span className="text-xs font-normal text-muted-foreground">
                {m.settings_import_beta()}
              </span>
            </span>
            <span className="text-xs font-normal text-muted-foreground group-open:hidden">
              {m.settings_import_plus_summary()}
            </span>
          </span>
        </summary>
        <div className="border-t border-border/60 px-4 pt-4">
          <ImportSection hideHeader />
        </div>
      </details>
    </div>
  )
}
