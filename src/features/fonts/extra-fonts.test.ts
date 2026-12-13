import { beforeAll, expect, test, vi } from "vitest"

beforeAll(() => {
  // jsdom has no FontFace; Excalidraw's register needs it.
  class FakeFontFace {
    family: string
    constructor(family: string) {
      this.family = family
    }
    load() {
      return Promise.resolve(this)
    }
  }
  vi.stubGlobal("FontFace", FakeFontFace)
})

test("registers Comfortaa and at least 10 picker-visible families", async () => {
  const { FONT_FAMILY } = await import("@excalidraw/excalidraw")
  const { Fonts } = await import("@excalidraw/excalidraw")
  const { ensureExtraFonts, EXTRA_FONTS } = await import("./extra-fonts")

  ensureExtraFonts()
  ensureExtraFonts() // idempotent

  expect((FONT_FAMILY as Record<string, number>).Comfortaa).toBe(20)
  expect(EXTRA_FONTS.length).toBeGreaterThanOrEqual(8)

  const nonDeprecated = Array.from(Fonts.registered.entries()).filter(
    ([, { metadata }]) =>
      !metadata.private && !metadata.fallback && !metadata.deprecated,
  )
  expect(nonDeprecated.length).toBeGreaterThanOrEqual(10)
  expect(Fonts.registered.has(20)).toBe(true)
  expect(Fonts.registered.get(20)?.fontFaces.length).toBeGreaterThan(0)
})

test("eager-loads each extra face into document.fonts for picker preview", async () => {
  const added: string[] = []
  class TrackingFontFace {
    family: string
    constructor(family: string) {
      this.family = family
    }
    load() {
      return Promise.resolve(this)
    }
  }
  vi.stubGlobal("FontFace", TrackingFontFace)
  Object.defineProperty(document, "fonts", {
    configurable: true,
    value: {
      check: () => false,
      add: (face: { family: string }) => {
        added.push(face.family)
      },
    },
  })

  // Fresh module so `registered` flag resets
  vi.resetModules()
  vi.stubGlobal("FontFace", TrackingFontFace)
  const { preloadExtraFonts, EXTRA_FONTS } = await import("./extra-fonts")
  await preloadExtraFonts()

  for (const font of EXTRA_FONTS) {
    expect(added).toContain(font.name)
  }
})

test("absoluteFontUri keeps http(s) and expands site-relative paths", async () => {
  const { absoluteFontUri } = await import("./extra-fonts")
  expect(absoluteFontUri("https://cdn.example/a.woff2")).toBe(
    "https://cdn.example/a.woff2",
  )
  expect(
    absoluteFontUri("/fonts/patrick-hand-latin-400.woff2", "https://rakugaki.test"),
  ).toBe("https://rakugaki.test/fonts/patrick-hand-latin-400.woff2")
})

test("registers faces with absolute https URIs for Excalidraw createUrls", async () => {
  vi.stubGlobal("location", { origin: "https://rakugaki.test" })
  Object.defineProperty(globalThis, "window", {
    configurable: true,
    value: { location: { origin: "https://rakugaki.test" } },
  })
  Object.defineProperty(document, "fonts", {
    configurable: true,
    value: { check: () => true, add: () => {} },
  })

  vi.resetModules()
  const { Fonts } = await import("@excalidraw/excalidraw")
  const { ensureExtraFonts } = await import("./extra-fonts")
  ensureExtraFonts()

  const entry = Fonts.registered.get(25)
  expect(entry).toBeTruthy()
  const face = entry!.fontFaces[0] as {
    urls?: Array<string | URL>
    fontFace?: FontFace
  }
  const hrefs = (face.urls ?? []).map((u) => String(u))
  // createUrls keeps http(s) as-is — must not be relative to ASSET_PATH
  expect(
    hrefs.some((u) =>
      u.startsWith("https://rakugaki.test/fonts/patrick-hand-latin-400.woff2"),
    ),
  ).toBe(true)
})
