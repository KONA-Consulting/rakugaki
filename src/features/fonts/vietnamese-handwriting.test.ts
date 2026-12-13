import { expect, test } from "vitest"
import { VIETNAMESE_UNICODE_RANGE } from "./vietnamese-handwriting"

test("vietnamese unicode-range covers the reported missing glyphs", () => {
  // Same samples users reported missing in Excalifont.
  const samples = ["ế", "ố", "ộ", "ư", "ợ", "đ", "Đ"]
  for (const ch of samples) {
    const cp = ch.codePointAt(0)!
    expect(
      rangeIncludes(VIETNAMESE_UNICODE_RANGE, cp),
      `${ch} U+${cp.toString(16)}`,
    ).toBe(true)
  }
})

function rangeIncludes(spec: string, codePoint: number): boolean {
  for (const part of spec.split(",")) {
    const token = part.trim()
    if (token.includes("-")) {
      const [a, b] = token.split("-").map((s) => Number.parseInt(s.replace("U+", ""), 16))
      if (codePoint >= a && codePoint <= b) return true
    } else {
      if (codePoint === Number.parseInt(token.replace("U+", ""), 16)) return true
    }
  }
  return false
}
