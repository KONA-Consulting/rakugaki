import { Link } from "@tanstack/react-router"
import {
  Check,
  CloudOff,
  Languages,
  LogOut,
  Settings,
  UserPlus,
  Users,
} from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { UserAvatar } from "@/components/user-avatar"
import { userDisplayName, userInitials } from "@/features/account/display-name"
import { setDeviceAccount } from "@/features/offline/store"
import { useOfflineEnabled } from "@/features/offline/use-offline-enabled"
import { authClient } from "@/lib/auth-client"
import { LANGUAGES, setLanguage } from "@/lib/language"
import { INVITES_ROUTE } from "@/lib/routes"
import { m } from "@/paraglide/messages"
import { getLocale, type Locale } from "@/paraglide/runtime"

export type SidebarUser = {
  id: string
  createdAt: Date
  email: string
  name: string | null
  image: string | null
  isAdmin: boolean
}

export function SidebarUserMenu({ user }: { user: SidebarUser }) {
  const offline = useOfflineEnabled()
  const displayName = userDisplayName(user)
  const locale = getLocale()
  const short = locale.split("-")[0]?.toUpperCase() ?? "EN"

  return (
    <div className="flex items-center gap-0.5">
      <DropdownMenu>
        {/* A quiet avatar row, not a card — per the prototype; the wash on
            hover is the only added affordance for the menu it opens. */}
        <DropdownMenuTrigger
          render={
            <button
              type="button"
              className="flex min-w-0 flex-1 items-center gap-2 rounded-md px-2 pt-1.5 pb-1 transition-colors hover:bg-sidebar-accent focus-visible:bg-sidebar-accent focus-visible:outline-none"
            />
          }
        >
          <UserAvatar
            initials={userInitials(user)}
            image={user.image}
            className="size-5.5"
          />
          <span className="truncate text-[12px] opacity-60">{displayName}</span>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          className="w-(--anchor-width) min-w-56 rounded-lg"
          side="top"
          align="start"
          sideOffset={4}
        >
          {user.isAdmin && (
            <>
              <DropdownMenuItem render={<Link to={INVITES_ROUTE} />}>
                <UserPlus className="mr-2 h-4 w-4" />
                {m.sidebar_invite_teammate()}
              </DropdownMenuItem>
              <DropdownMenuItem render={<Link to="/settings/members" />}>
                <Users className="mr-2 h-4 w-4" />
                {m.settings_nav_members()}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
            </>
          )}
          {/* Client-side, so the open canvas unmounts and flushes its edits. */}
          {offline && (
            <DropdownMenuItem render={<Link to="/offline" />}>
              <CloudOff className="mr-2 h-4 w-4" />
              {m.offline_title()}
            </DropdownMenuItem>
          )}
          <DropdownMenuItem render={<Link to="/settings" />}>
            <Settings className="mr-2 h-4 w-4" />
            {m.settings_title()}
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={async () => {
              await authClient.signOut()
              setDeviceAccount(null)
              window.location.href = "/login"
            }}
          >
            <LogOut className="mr-2 h-4 w-4" />
            {m.sidebar_sign_out()}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <button
              type="button"
              aria-label={m.sidebar_language()}
              title={m.sidebar_language()}
              className="flex shrink-0 items-center gap-1 rounded-md px-1.5 py-1.5 text-[11px] font-medium text-muted-foreground/80 transition-colors hover:bg-sidebar-accent hover:text-foreground focus-visible:bg-sidebar-accent focus-visible:outline-none"
            />
          }
        >
          <Languages className="h-3.5 w-3.5" />
          <span className="tabular-nums">{short}</span>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          className="min-w-44 rounded-lg"
          side="top"
          align="end"
          sideOffset={4}
        >
          {(Object.entries(LANGUAGES) as [Locale, string][]).map(
            ([code, label]) => (
              <DropdownMenuItem
                key={code}
                onClick={() => {
                  if (code !== locale) setLanguage(code)
                }}
              >
                <span className="flex-1">{label}</span>
                {code === locale && <Check className="h-3.5 w-3.5 text-iris" />}
              </DropdownMenuItem>
            ),
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}
