import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { Link } from "@tanstack/react-router"
import { Bell } from "lucide-react"
import { useState } from "react"
import {
  markMyNotificationRead,
  markMyNotificationsRead,
} from "@/features/notifications/server"
import {
  notificationsQueryOptions,
  unreadNotificationsQueryOptions,
} from "@/features/notifications/queries"
import { formatAgo } from "@/lib/relative-time"
import { cn } from "@/lib/utils"
import { m } from "@/paraglide/messages"

export function NotificationsBell() {
  const [open, setOpen] = useState(false)
  const queryClient = useQueryClient()
  const { data: unread = 0 } = useQuery(unreadNotificationsQueryOptions())
  const { data: items = [] } = useQuery({
    ...notificationsQueryOptions(),
    enabled: open,
  })
  const markOne = useMutation({
    mutationFn: (id: string) => markMyNotificationRead({ data: id }),
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: ["notifications"] })
    },
  })
  const markAll = useMutation({
    mutationFn: () => markMyNotificationsRead(),
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: ["notifications"] })
    },
  })

  return (
    <div className="relative">
      <button
        type="button"
        aria-label={m.notifications_title()}
        onClick={() => setOpen((v) => !v)}
        className="relative flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-[12px] text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-foreground"
      >
        <Bell className="h-3.5 w-3.5" strokeWidth={2.25} />
        <span className="truncate">{m.notifications_title()}</span>
        {unread > 0 && (
          <span className="ml-auto flex h-4 min-w-4 items-center justify-center rounded-full bg-iris px-1 text-[10px] font-semibold text-white tabular-nums">
            {unread > 99 ? "99+" : unread}
          </span>
        )}
      </button>
      {open && (
        <div className="absolute bottom-full left-0 z-50 mb-1 w-72 rounded-md border border-border bg-background shadow-lg">
          <div className="flex items-center justify-between border-b border-border/60 px-3 py-2">
            <span className="text-xs font-semibold">{m.notifications_title()}</span>
            {unread > 0 && (
              <button
                type="button"
                className="text-[11px] font-medium text-iris hover:text-iris-strong"
                onClick={() => markAll.mutate()}
              >
                {m.notifications_mark_all_read()}
              </button>
            )}
          </div>
          <ul className="max-h-72 overflow-auto py-1">
            {items.length === 0 ? (
              <li className="px-3 py-4 text-center text-xs text-muted-foreground">
                {m.notifications_empty()}
              </li>
            ) : (
              items.map((item) => (
                <li key={item.id}>
                  <Link
                    to="/draw/$id"
                    params={{ id: item.drawingId }}
                    className={cn(
                      "block px-3 py-2 text-left text-xs hover:bg-well",
                      !item.readAt && "bg-iris-muted/40",
                    )}
                    onClick={() => {
                      if (!item.readAt) markOne.mutate(item.id)
                      setOpen(false)
                    }}
                  >
                    <p className="font-medium text-foreground">
                      {m.notifications_mention_title({
                        name: item.actor?.name ?? m.comments_former_member(),
                        drawing: item.drawingName,
                      })}
                    </p>
                    <p className="mt-0.5 text-muted-foreground">
                      {formatAgo(item.createdAt)}
                    </p>
                  </Link>
                </li>
              ))
            )}
          </ul>
        </div>
      )}
    </div>
  )
}
