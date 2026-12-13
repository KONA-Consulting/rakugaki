/** Comment body mention tokens: `@[Display Name](user:ID)`. */

const TOKEN =
  /@\[([^\]]+)\]\(user:([A-Za-z0-9_-]+)\)/g

export function encodeMention(displayName: string, userId: string): string {
  const safe = displayName.replace(/[\[\]]/g, "")
  return `@[${safe}](user:${userId})`
}

/** Unique user ids referenced by tokens in body, in order of first appearance. */
export function parseMentionIds(body: string): string[] {
  const ids: string[] = []
  const seen = new Set<string>()
  for (const match of body.matchAll(TOKEN)) {
    const id = match[2]
    if (seen.has(id)) continue
    seen.add(id)
    ids.push(id)
  }
  return ids
}

/** Plain display text for emails / notifications / the composer. */
export function mentionPlainText(body: string): string {
  return body
    .replace(TOKEN, "@$1")
    .replace(/\(user:[A-Za-z0-9_-]+\)/g, "")
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
}

/**
 * Turns composer display text (`@Ada`) into stored tokens using the name→id
 * map from picker inserts (and prior tokens when editing). Longer names win
 * first so `@Ada Lovelace` is not partially replaced as `@Ada`.
 */
export function materializeMentions(
  displayBody: string,
  nameToUserId: ReadonlyMap<string, string>,
): string {
  if (nameToUserId.size === 0) return displayBody
  const names = [...nameToUserId.keys()].sort((a, b) => b.length - a.length)
  let result = displayBody
  for (const name of names) {
    const id = nameToUserId.get(name)
    if (!id) continue
    const re = new RegExp(`@${escapeRegExp(name)}(?![\\w])`, "g")
    result = result.replace(re, encodeMention(name, id))
  }
  return result
}

/** Seed a name→id map from tokens already in a stored body (edit flow). */
export function mentionNameMap(body: string): Map<string, string> {
  const map = new Map<string, string>()
  for (const match of body.matchAll(TOKEN)) {
    map.set(match[1], match[2])
  }
  return map
}

export type MentionSegment =
  | { type: "text"; value: string }
  | { type: "mention"; display: string; userId: string }

/** Split body into text and mention segments for UI rendering. */
export function mentionSegments(body: string): MentionSegment[] {
  const segments: MentionSegment[] = []
  let last = 0
  for (const match of body.matchAll(TOKEN)) {
    const start = match.index ?? 0
    if (start > last) {
      segments.push({ type: "text", value: body.slice(last, start) })
    }
    segments.push({
      type: "mention",
      display: match[1],
      userId: match[2],
    })
    last = start + match[0].length
  }
  if (last < body.length) {
    segments.push({ type: "text", value: body.slice(last) })
  }
  return segments
}
