import { useQuery } from "@tanstack/react-query"
import { Skeleton } from "@/components/ui/skeleton"
import { formatBytes } from "@/features/instance/format-bytes"
import { instanceStatsQueryOptions } from "@/features/instance/queries"
import { useDelayedVisible } from "@/hooks/use-delayed-visible"
import { m } from "@/paraglide/messages"
import { getLocale } from "@/paraglide/runtime"

export function InstanceSection() {
  const { data: stats, isPending } = useQuery(instanceStatsQueryOptions())
  const showSkeleton = useDelayedVisible(isPending)

  if (isPending) return showSkeleton ? <InstanceSkeleton /> : null
  if (!stats) return null

  const count = new Intl.NumberFormat(getLocale())
  const rows = [
    { label: m.settings_instance_version(), value: `v${stats.version}` },
    {
      label: m.settings_instance_users(),
      value: count.format(stats.userCount),
    },
    {
      label: m.settings_instance_drawings(),
      value: count.format(stats.drawingCount),
    },
    {
      label: m.settings_instance_storage(),
      value: formatBytes(stats.storageBytes),
    },
  ]

  return (
    <>
      <section className="animate-in fade-in-0 duration-200 motion-reduce:animate-none">
        <div className="mb-4">
          <h2 className="text-foreground text-sm font-medium">
            {m.settings_instance_title()}
          </h2>
          <p className="text-muted-foreground text-xs">
            {m.settings_instance_description()}
          </p>
        </div>

        <dl>
          {rows.map((row, index) => (
            <div
              key={row.label}
              className={`flex items-center justify-between gap-3 py-2.5 ${
                index !== 0 ? "border-border/60 border-t" : ""
              }`}
            >
              <dt className="text-muted-foreground text-sm">{row.label}</dt>
              <dd className="text-foreground text-sm tabular-nums">
                {row.value}
              </dd>
            </div>
          ))}
        </dl>
      </section>

    </>
  )
}

function InstanceSkeleton() {
  return (
    <div>
      <div className="mb-4 flex flex-col gap-1.5">
        <Skeleton className="h-4 w-16" />
        <Skeleton className="h-3 w-40" />
      </div>
      <div>
        {[0, 1, 2, 3].map((rowIndex) => (
          <div
            key={rowIndex}
            className={`flex items-center justify-between py-2.5 ${
              rowIndex !== 0 ? "border-border/60 border-t" : ""
            }`}
          >
            <Skeleton className="h-3.5 w-24" />
            <Skeleton className="h-3.5 w-16" />
          </div>
        ))}
      </div>
    </div>
  )
}
