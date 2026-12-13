/**
 * Extra canvas fonts for the Font picker (Excalidraw only ships 4 non-deprecated
 * faces). Mutates FONT_FAMILY then registers faces on Fonts.
 *
 * Comfortaa ≈ Kona brand geometric (Futura is proprietary; Comfortaa is the
 * free on-brand stand-in used across Kona web packs).
 *
 * Import only from `@excalidraw/excalidraw` — bare `@excalidraw/common` is not
 * a direct dep and fails Vite/pnpm Docker builds. Metrics go into Fonts.register;
 * missing FONT_METADATA falls back to Excalifont line-height (acceptable).
 * Top-picks are re-asserted by `withFontTopPicks` if restore drops unknown ids.
 */
import { FONT_FAMILY, Fonts } from "@excalidraw/excalidraw"

type Metrics = {
  unitsPerEm: number
  ascender: number
  descender: number
  lineHeight: number
}

type ExtraFont = {
  /** CSS / FONT_FAMILY key (shown in the picker). */
  name: string
  id: number
  uri: string
  metrics: Metrics
}

const SANS: Metrics = {
  unitsPerEm: 1000,
  ascender: 1000,
  descender: -300,
  lineHeight: 1.25,
}
const HAND: Metrics = {
  unitsPerEm: 1000,
  ascender: 886,
  descender: -374,
  lineHeight: 1.25,
}
const MONO: Metrics = {
  unitsPerEm: 1000,
  ascender: 980,
  descender: -280,
  lineHeight: 1.2,
}
const DISPLAY: Metrics = {
  unitsPerEm: 1000,
  ascender: 950,
  descender: -250,
  lineHeight: 1.15,
}

/** IDs 20+ — keep clear of Excalidraw 1–10 / fallbacks 100 / 1000. */
export const EXTRA_FONTS: readonly ExtraFont[] = [
  {
    name: "Comfortaa",
    id: 20,
    uri: "/fonts/comfortaa-latin-400.woff2",
    metrics: SANS,
  },
  {
    name: "Be Vietnam Pro",
    id: 21,
    uri: "/fonts/be-vietnam-pro-latin-400.woff2",
    metrics: SANS,
  },
  {
    name: "Quicksand",
    id: 22,
    uri: "/fonts/quicksand-latin-400.woff2",
    metrics: SANS,
  },
  {
    name: "Space Grotesk",
    id: 23,
    uri: "/fonts/space-grotesk-latin-400.woff2",
    metrics: SANS,
  },
  {
    name: "JetBrains Mono",
    id: 24,
    uri: "/fonts/jetbrains-mono-latin-400.woff2",
    metrics: MONO,
  },
  {
    name: "Patrick Hand",
    id: 25,
    uri: "/fonts/patrick-hand-latin-400.woff2",
    metrics: HAND,
  },
  {
    name: "Fraunces",
    id: 26,
    uri: "/fonts/fraunces-latin-400.woff2",
    metrics: DISPLAY,
  },
  {
    name: "Oswald",
    id: 27,
    uri: "/fonts/oswald-latin-400.woff2",
    metrics: DISPLAY,
  },
] as const

let registered = false

type FontsRegister = {
  register: (
    family: string,
    metadata: { metrics: Metrics },
    ...faces: Array<{ uri: string; descriptors?: FontFaceDescriptors }>
  ) => Map<number, unknown>
}

/**
 * ExcalidrawFontFace.createUrls() treats non-http paths as relative to
 * window.EXCALIDRAW_ASSET_PATH (Vite hashed /assets/…), not the site origin.
 * "/fonts/foo.woff2" → fetches /assets/fonts/foo.woff2 → 404 → Helvetica/sans
 * fallback on the canvas. Absolute https?:// URLs skip that and load correctly.
 */
export function absoluteFontUri(path: string, origin = defaultOrigin()): string {
  if (
    path.startsWith("http://") ||
    path.startsWith("https://") ||
    path.startsWith("data:") ||
    path.startsWith("local:")
  ) {
    return path
  }
  if (!origin) return path
  return new URL(path, origin.endsWith("/") ? origin : `${origin}/`).href
}

function defaultOrigin(): string {
  if (typeof window === "undefined" || !window.location?.origin) return ""
  return window.location.origin
}

/**
 * Register with Excalidraw + eagerly load into `document.fonts`.
 * Without the load step, FontPicker labels set `font-family: Name` but the
 * face never arrives → every custom name looks like the same system sans.
 */
export function ensureExtraFonts(): void {
  // Browser only — need origin for absolute URIs; avoid SSR registering
  // relative paths that then stick in Fonts.registered forever.
  if (typeof window === "undefined") return
  if (registered) return
  registered = true

  const familyMap = FONT_FAMILY as Record<string, number>
  for (const font of EXTRA_FONTS) {
    familyMap[font.name] = font.id
  }

  // Force built-in init, then register extras (Fonts.register is runtime-public).
  void Fonts.registered
  const register = (Fonts as unknown as FontsRegister).register.bind(Fonts)
  for (const font of EXTRA_FONTS) {
    const uri = absoluteFontUri(font.uri)
    if (!Fonts.registered.has(font.id)) {
      register(
        font.name,
        { metrics: font.metrics },
        {
          uri,
          descriptors: {
            weight: "400",
            style: "normal",
            display: "swap",
          },
        },
      )
    }
    void loadBrowserFace(font.name, uri)
  }
}

function loadBrowserFace(family: string, uri: string): Promise<void> {
  if (typeof document === "undefined" || !document.fonts) {
    return Promise.resolve()
  }
  const probe = `16px "${family}"`
  if (document.fonts.check(probe)) return Promise.resolve()
  const face = new FontFace(family, `url(${uri})`, {
    weight: "400",
    style: "normal",
    display: "swap",
  })
  document.fonts.add(face)
  return face.load().then(
    () => undefined,
    () => undefined,
  )
}

/** Test / await helper — resolves when every extra face has tried to load. */
export function preloadExtraFonts(): Promise<void> {
  ensureExtraFonts()
  const origin = defaultOrigin()
  return Promise.all(
    EXTRA_FONTS.map((f) =>
      loadBrowserFace(f.name, absoluteFontUri(f.uri, origin)),
    ),
  ).then(() => undefined)
}
