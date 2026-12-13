import type { ReactNode } from "react"
import { KonaMark, KonaWordmark } from "@/components/kona-logo"
import { useApplyTheme } from "@/hooks/use-theme"
import { m } from "@/paraglide/messages"

type Props = {
  title: string
  subtitle: string
  children: ReactNode
}

export function AuthPage({ title, subtitle, children }: Props) {
  useApplyTheme("light")
  return (
    <div className="flex min-h-screen bg-[#f7f4f1]">
      <div className="flex min-h-screen w-full flex-col items-center justify-center p-6 md:w-[46%]">
        <div className="w-full max-w-[22rem]">
          <div className="mb-10">
            <KonaWordmark />
            <div className="mt-8">
              <h1 className="text-[1.375rem] font-semibold tracking-[-0.03em] text-foreground">
                {title}
              </h1>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                {subtitle}
              </p>
            </div>
          </div>
          {children}
          <p className="mt-10 text-center text-[11px] text-muted-foreground/80">
            {m.app_tagline()}
          </p>
        </div>
      </div>
      <div
        data-auth-panel
        className="relative m-3 hidden overflow-hidden rounded-[1.75rem] md:flex md:flex-1"
        style={{
          background:
            "radial-gradient(120% 90% at 20% 10%, #b01212 0%, #8b0000 42%, #4a0000 100%)",
        }}
      >
        <div
          className="absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              "linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />
        <div className="relative z-10 m-auto flex max-w-md flex-col items-center px-10 text-center text-white">
          <KonaMark className="h-28 w-28 rounded-[1.35rem] shadow-[0_24px_60px_rgba(0,0,0,0.35)] ring-1 ring-white/15" />
          <p className="mt-8 text-[1.65rem] font-semibold tracking-[-0.03em]">
            KONA Rakugaki
          </p>
          <p className="mt-2 text-sm leading-relaxed text-white/75">
            Sketch together. Folders, team space, and live boards — hosted for
            KONA Consulting.
          </p>
        </div>
      </div>
    </div>
  )
}
