/**
 * Default top-picks row (toolbar). Available fonts list also includes every
 * non-deprecated registered face — see `extra-fonts.ts` (≥10 total).
 *
 * 20 Comfortaa (brand) · 5 Excalifont · 6 Nunito · 21 Be Vietnam Pro ·
 * 22 Quicksand · 23 Space Grotesk · 25 Patrick Hand · 7 Lilita One
 */
export const FONT_TOP_PICKS = [20, 5, 6, 21, 22, 23, 25, 7] as const

type SceneData = {
  appState?: { fontTopPicks?: readonly number[] | null } | null
} | null

export function withFontTopPicks<T extends SceneData>(data: T): T {
  if (!data) return data
  const picks = data.appState?.fontTopPicks
  // Refresh when Comfortaa (brand) is missing from an older saved row.
  if (
    picks &&
    picks.length >= FONT_TOP_PICKS.length &&
    picks.includes(FONT_TOP_PICKS[0])
  ) {
    return data
  }
  return {
    ...data,
    appState: {
      ...data.appState,
      fontTopPicks: [...FONT_TOP_PICKS],
    },
  }
}
