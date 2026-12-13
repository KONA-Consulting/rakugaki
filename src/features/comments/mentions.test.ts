import { expect, test } from "vitest"
import {
  encodeMention,
  materializeMentions,
  mentionNameMap,
  mentionPlainText,
  mentionSegments,
  parseMentionIds,
} from "./mentions"

test("encodeMention builds a stable token", () => {
  expect(encodeMention("Ada Lovelace", "ada")).toBe(
    "@[Ada Lovelace](user:ada)",
  )
  expect(encodeMention("Bo [x]", "bo")).toBe("@[Bo x](user:bo)")
})

test("parseMentionIds returns unique ids in order", () => {
  const body = `Hi ${encodeMention("Ada", "ada")} and ${encodeMention("Bo", "bo")} again ${encodeMention("Ada", "ada")}`
  expect(parseMentionIds(body)).toEqual(["ada", "bo"])
  expect(parseMentionIds("no mentions")).toEqual([])
})

test("mentionPlainText strips token syntax", () => {
  expect(mentionPlainText(`Ping ${encodeMention("Ada", "ada")}`)).toBe(
    "Ping @Ada",
  )
  expect(
    mentionPlainText(
      "Welcome @[khanh](user:6kaLXEAkp6APGAzsV0ByL2UEo5UoQcKo)",
    ),
  ).toBe("Welcome @khanh")
})

test("mentionSegments splits text and mentions", () => {
  expect(mentionSegments(`Hi ${encodeMention("Ada", "ada")}!`)).toEqual([
    { type: "text", value: "Hi " },
    { type: "mention", display: "Ada", userId: "ada" },
    { type: "text", value: "!" },
  ])
})

test("materializeMentions encodes picked @Name spans only", () => {
  const map = new Map([
    ["Ada Lovelace", "ada"],
    ["Bo", "bo"],
  ])
  expect(materializeMentions("Hi @Ada Lovelace and @Bo", map)).toBe(
    `Hi ${encodeMention("Ada Lovelace", "ada")} and ${encodeMention("Bo", "bo")}`,
  )
  expect(materializeMentions("@Unknown hi", map)).toBe("@Unknown hi")
})

test("mentionNameMap reads tokens for edit seeding", () => {
  expect(
    [...mentionNameMap(`x ${encodeMention("Ada", "ada")}`).entries()],
  ).toEqual([["Ada", "ada"]])
})
