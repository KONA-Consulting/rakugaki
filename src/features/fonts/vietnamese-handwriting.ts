/**
 * Excalifont / Virgil (Excalidraw's handwriting faces) omit Vietnamese
 * precomposed glyphs (ế, ố, ộ, ư, …). Register Patrick Hand — OFL, full VN —
 * under the same CSS family names with unicode-range so the canvas picks it
 * only for those codepoints and keeps Excalifont for everything else.
 *
 * Upstream: https://github.com/excalidraw/excalidraw/issues/9438
 */

/** Same range Excalidraw ships for Google Fonts Vietnamese subsets. */
export const VIETNAMESE_UNICODE_RANGE =
  "U+0102-0103, U+0110-0111, U+0128-0129, U+0168-0169, U+01A0-01A1, U+01AF-01B0, U+0300-0301, U+0303-0304, U+0308-0309, U+0323, U+0329, U+1EA0-1EF9, U+20AB"

const FONT_URL = "/fonts/patrick-hand-vietnamese.woff2"

/** CSS families Excalidraw assigns to handwriting text elements. */
const HANDWRITING_FAMILIES = ["Excalifont", "Virgil"] as const

let loadPromise: Promise<void> | null = null

export function ensureVietnameseHandwritingFonts(): Promise<void> {
  if (typeof document === "undefined") return Promise.resolve()
  if (loadPromise) return loadPromise

  loadPromise = (async () => {
    const faces = HANDWRITING_FAMILIES.map(
      (family) =>
        new FontFace(family, `url(${FONT_URL})`, {
          style: "normal",
          weight: "400",
          display: "swap",
          unicodeRange: VIETNAMESE_UNICODE_RANGE,
        }),
    )
    await Promise.all(faces.map((face) => face.load()))
    for (const face of faces) document.fonts.add(face)
    // Warm the families so the first VN keystroke does not flash tofu.
    await Promise.all(
      HANDWRITING_FAMILIES.map((family) =>
        document.fonts.load(`16px ${family}`, "ếốộư"),
      ),
    )
  })().catch((error) => {
    loadPromise = null
    console.warn("[rakugaki] Vietnamese handwriting font failed to load", error)
  })

  return loadPromise
}
