/**
 * Starter board templates for Create dialog.
 * Elements are plain Excalidraw JSON — enough for text + frames to land on open.
 */

export type TemplateId =
  | "blank"
  | "workshop"
  | "architecture"
  | "meeting"
  | "pitch"
  | "retro"
  | "user_journey"

type El = Record<string, unknown>

let seed = 1
function nextSeed() {
  seed = (seed * 1103515245 + 12345) & 0x7fffffff
  return seed
}

function base(partial: El): El {
  return {
    angle: 0,
    strokeColor: "#1e1e1e",
    backgroundColor: "transparent",
    fillStyle: "solid",
    strokeWidth: 1.5,
    strokeStyle: "solid",
    roughness: 1,
    opacity: 100,
    groupIds: [],
    frameId: null,
    roundness: null,
    seed: nextSeed(),
    version: 1,
    versionNonce: nextSeed(),
    isDeleted: false,
    boundElements: null,
    updated: 1,
    link: null,
    locked: false,
    ...partial,
  }
}

function rect(
  id: string,
  x: number,
  y: number,
  width: number,
  height: number,
  opts: { bg?: string; stroke?: string } = {},
): El {
  return base({
    id,
    type: "rectangle",
    x,
    y,
    width,
    height,
    backgroundColor: opts.bg ?? "#eef2ff",
    strokeColor: opts.stroke ?? "#6366f1",
    roundness: { type: 3 },
  })
}

function text(
  id: string,
  content: string,
  x: number,
  y: number,
  opts: { size?: number; color?: string; width?: number } = {},
): El {
  const fontSize = opts.size ?? 20
  const lines = content.split("\n")
  const width =
    opts.width ??
    Math.max(
      160,
      ...lines.map((line) => Math.ceil(line.length * fontSize * 0.55)),
    )
  const height = Math.ceil(lines.length * fontSize * 1.35)
  return base({
    id,
    type: "text",
    x,
    y,
    width,
    height,
    text: content,
    originalText: content,
    fontSize,
    fontFamily: 1,
    textAlign: "left",
    verticalAlign: "top",
    strokeColor: opts.color ?? "#1e1e1e",
    containerId: null,
    lineHeight: 1.25,
    autoResize: true,
  })
}

function arrow(
  id: string,
  x: number,
  y: number,
  points: [number, number][],
): El {
  return base({
    id,
    type: "arrow",
    x,
    y,
    width: Math.abs(points[points.length - 1]?.[0] ?? 0),
    height: Math.abs(points[points.length - 1]?.[1] ?? 0),
    points,
    lastCommittedPoint: null,
    startBinding: null,
    endBinding: null,
    startArrowhead: null,
    endArrowhead: "arrow",
    strokeColor: "#6366f1",
  })
}

const TEMPLATES: Record<Exclude<TemplateId, "blank">, () => El[]> = {
  workshop: () => [
    text("t-title", "Workshop agenda", 80, 40, { size: 36 }),
    text("t-sub", "Goal · Outcomes · Timebox", 80, 90, {
      size: 16,
      color: "#64748b",
    }),
    rect("b1", 80, 150, 280, 160),
    text("b1t", "1. Kick-off (10m)\n· Context\n· Success criteria", 100, 170),
    rect("b2", 400, 150, 280, 160, { bg: "#ecfdf5", stroke: "#10b981" }),
    text("b2t", "2. Dive deep (40m)\n· Breakouts\n· Capture decisions", 420, 170),
    rect("b3", 720, 150, 280, 160, { bg: "#fff7ed", stroke: "#f97316" }),
    text("b3t", "3. Close (15m)\n· Owners\n· Next steps", 740, 170),
    text("park", "Parking lot", 80, 360, { size: 18, color: "#64748b" }),
    rect("parkb", 80, 390, 920, 100, { bg: "#f8fafc", stroke: "#94a3b8" }),
  ],
  architecture: () => [
    text("a-title", "System sketch", 80, 40, { size: 36 }),
    rect("a-user", 80, 160, 160, 80, { bg: "#fef3c7", stroke: "#d97706" }),
    text("a-usert", "Users / Channels", 95, 185, { size: 16 }),
    arrow("a1", 250, 200, [[0, 0], [80, 0]]),
    rect("a-app", 350, 140, 220, 120, { bg: "#eef2ff", stroke: "#6366f1" }),
    text("a-appt", "App / API\n· Auth\n· Domain", 370, 165),
    arrow("a2", 580, 200, [[0, 0], [80, 0]]),
    rect("a-db", 680, 160, 180, 80, { bg: "#ecfdf5", stroke: "#10b981" }),
    text("a-dbt", "Data store", 715, 185, { size: 16 }),
    rect("a-ext", 350, 320, 220, 90, { bg: "#fce7f3", stroke: "#db2777" }),
    text("a-extt", "Integrations\n(ERP · Drive · Mail)", 370, 340, { size: 16 }),
    arrow("a3", 460, 265, [[0, 0], [0, 50]]),
    text("a-note", "Label trust boundaries + failure modes", 80, 450, {
      size: 14,
      color: "#64748b",
    }),
  ],
  meeting: () => [
    text("m-title", "Meeting notes", 80, 40, { size: 36 }),
    text("m-meta", "Date · Attendees · Owner", 80, 95, {
      size: 16,
      color: "#64748b",
    }),
    rect("m1", 80, 150, 420, 200),
    text("m1t", "Agenda\n1.\n2.\n3.", 100, 170),
    rect("m2", 540, 150, 420, 200, { bg: "#ecfdf5", stroke: "#10b981" }),
    text("m2t", "Decisions\n·\n·\n·", 560, 170),
    rect("m3", 80, 380, 880, 160, { bg: "#fff7ed", stroke: "#f97316" }),
    text("m3t", "Actions\n· Owner — due — task", 100, 400),
  ],
  pitch: () => [
    text("p-title", "Pitch storyboard", 80, 40, { size: 36 }),
    ...(["Problem", "Insight", "Solution", "Proof", "Ask"] as const).flatMap(
      (label, i) => {
        const x = 80 + i * 200
        const colors = [
          { bg: "#fee2e2", stroke: "#ef4444" },
          { bg: "#fef3c7", stroke: "#d97706" },
          { bg: "#eef2ff", stroke: "#6366f1" },
          { bg: "#ecfdf5", stroke: "#10b981" },
          { bg: "#fce7f3", stroke: "#db2777" },
        ][i]!
        return [
          rect(`p${i}`, x, 140, 170, 200, colors),
          text(`pt${i}`, `${i + 1}. ${label}\n\n…`, x + 16, 160, { size: 18 }),
        ]
      },
    ),
  ],
  retro: () => [
    text("r-title", "Sprint retro", 80, 40, { size: 36 }),
    rect("r1", 80, 140, 280, 320, { bg: "#ecfdf5", stroke: "#10b981" }),
    text("r1t", "Went well\n+\n+\n+", 100, 160),
    rect("r2", 400, 140, 280, 320, { bg: "#fef3c7", stroke: "#d97706" }),
    text("r2t", "To improve\n~\n~\n~", 420, 160),
    rect("r3", 720, 140, 280, 320, { bg: "#eef2ff", stroke: "#6366f1" }),
    text("r3t", "Try next\n→\n→\n→", 740, 160),
  ],
  user_journey: () => [
    text("j-title", "User journey", 80, 40, { size: 36 }),
    text("j-sub", "Persona · Goal · Emotion line", 80, 95, {
      size: 16,
      color: "#64748b",
    }),
    ...(["Discover", "Try", "Adopt", "Rely", "Advocate"] as const).flatMap(
      (stage, i) => {
        const x = 80 + i * 200
        return [
          rect(`j${i}`, x, 160, 170, 120),
          text(`jt${i}`, stage, x + 20, 200, { size: 18 }),
          ...(i < 4
            ? [arrow(`ja${i}`, x + 175, 220, [[0, 0], [20, 0]])]
            : []),
        ]
      },
    ),
    rect("jpain", 80, 330, 970, 120, { bg: "#fff7ed", stroke: "#f97316" }),
    text("jpaint", "Pain points / opportunities", 100, 360),
  ],
}

export const TEMPLATE_IDS: TemplateId[] = [
  "blank",
  "workshop",
  "architecture",
  "meeting",
  "pitch",
  "retro",
  "user_journey",
]

export function isTemplateId(value: string): value is TemplateId {
  return (TEMPLATE_IDS as string[]).includes(value)
}

export function elementsForTemplate(id: TemplateId | null | undefined): El[] {
  if (!id || id === "blank") return []
  return TEMPLATES[id]()
}

export function defaultNameForTemplate(id: TemplateId): string | undefined {
  if (id === "blank") return undefined
  const names: Record<Exclude<TemplateId, "blank">, string> = {
    workshop: "Workshop agenda",
    architecture: "System sketch",
    meeting: "Meeting notes",
    pitch: "Pitch storyboard",
    retro: "Sprint retro",
    user_journey: "User journey",
  }
  return names[id]
}
