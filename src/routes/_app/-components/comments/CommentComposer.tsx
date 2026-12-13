// The text box for a new thread, a reply, or an edit. Enter sends,
// Shift+Enter adds a line. Typing @ opens a member picker when drawingId is set.
// The textarea shows plain `@Name`; tokens are applied only on submit.

import { useQuery } from "@tanstack/react-query"
import { useMemo, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { MAX_COMMENT_LENGTH } from "@/features/comments/limits"
import { mentionCandidatesQueryOptions } from "@/features/comments/mention-candidates"
import {
  materializeMentions,
  mentionNameMap,
  mentionPlainText,
} from "@/features/comments/mentions"
import { cn } from "@/lib/utils"
import { m } from "@/paraglide/messages"

const SHOW_COUNT_FROM = MAX_COMMENT_LENGTH - 200

export function CommentComposer({
  initialBody = "",
  placeholder,
  submitLabel,
  pending,
  autoFocus = false,
  drawingId,
  onSubmit,
  onCancel,
}: {
  initialBody?: string
  placeholder?: string
  submitLabel: string
  pending: boolean
  autoFocus?: boolean
  /** When set, `@` opens a mention picker for members who can see the drawing. */
  drawingId?: string
  onSubmit: (body: string) => void
  onCancel?: () => void
}) {
  const [body, setBody] = useState(() => mentionPlainText(initialBody))
  const nameToUserId = useRef(mentionNameMap(initialBody))
  const [mentionQuery, setMentionQuery] = useState<string | null>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const { data: candidates = [] } = useQuery({
    ...mentionCandidatesQueryOptions(drawingId ?? ""),
    enabled: Boolean(drawingId) && mentionQuery !== null,
  })

  const filtered = useMemo(() => {
    if (mentionQuery === null) return []
    const q = mentionQuery.toLowerCase()
    return candidates
      .filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.email.toLowerCase().includes(q),
      )
      .slice(0, 8)
  }, [candidates, mentionQuery])

  const length = [...body.trim()].length
  const tooLong = length > MAX_COMMENT_LENGTH
  const canSubmit = length > 0 && !tooLong && !pending
  const submit = () => {
    if (!canSubmit) return
    onSubmit(materializeMentions(body, nameToUserId.current))
  }

  const detectMention = (value: string, cursor: number) => {
    const before = value.slice(0, cursor)
    const match = before.match(/@([^\s@]*)$/)
    setMentionQuery(match ? match[1] : null)
  }

  const insertMention = (user: { id: string; name: string }) => {
    const el = textareaRef.current
    const cursor = el?.selectionStart ?? body.length
    const before = body.slice(0, cursor)
    const after = body.slice(cursor)
    const label = user.name.replace(/[\[\]]/g, "")
    nameToUserId.current.set(label, user.id)
    const replaced = before.replace(/@([^\s@]*)$/, `@${label} `)
    setBody(replaced + after)
    setMentionQuery(null)
    requestAnimationFrame(() => {
      const pos = replaced.length
      el?.focus()
      el?.setSelectionRange(pos, pos)
    })
  }

  return (
    <form
      className="relative flex flex-col gap-2"
      onSubmit={(event) => {
        event.preventDefault()
        submit()
      }}
    >
      {filtered.length > 0 && (
        <ul
          className="absolute bottom-full left-0 z-20 mb-1 max-h-40 w-full overflow-auto rounded-md border border-border bg-background py-1 shadow-md"
          role="listbox"
        >
          {filtered.map((user) => (
            <li key={user.id}>
              <button
                type="button"
                className="flex w-full items-center gap-2 px-2.5 py-1.5 text-left text-sm hover:bg-iris-muted"
                onMouseDown={(event) => {
                  event.preventDefault()
                  insertMention(user)
                }}
              >
                <span className="font-medium">@{user.name}</span>
                <span className="truncate text-xs text-muted-foreground">
                  {user.email}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
      <textarea
        ref={textareaRef}
        value={body}
        placeholder={placeholder}
        aria-label={placeholder ?? submitLabel}
        autoFocus={autoFocus}
        rows={2}
        onChange={(event) => {
          const value = event.currentTarget.value
          setBody(value)
          if (drawingId) detectMention(value, event.currentTarget.selectionStart)
          else setMentionQuery(null)
        }}
        onKeyDown={(event) => {
          if (event.key === "Enter" && !event.shiftKey) {
            event.preventDefault()
            submit()
          } else if (event.key === "Escape") {
            if (mentionQuery !== null) {
              event.preventDefault()
              setMentionQuery(null)
            } else if (onCancel) {
              event.preventDefault()
              onCancel()
            }
          }
        }}
        className="max-h-40 min-h-14 w-full resize-none rounded-md border border-transparent bg-well px-2.5 py-1.5 text-sm shadow-well outline-none placeholder:text-muted-foreground/50 focus-visible:border-ring focus-visible:ring-[2px] focus-visible:ring-ring/30 [field-sizing:content]"
      />
      <div className="flex items-center gap-2">
        {length >= SHOW_COUNT_FROM && (
          <span
            className={cn(
              "text-xs tabular-nums text-muted-foreground",
              tooLong && "text-destructive",
            )}
          >
            {length}/{MAX_COMMENT_LENGTH}
          </span>
        )}
        <div className="ml-auto flex gap-2">
          {onCancel && (
            <Button type="button" variant="ghost" size="sm" onClick={onCancel}>
              {m.comments_cancel()}
            </Button>
          )}
          <Button
            type="submit"
            variant="primary"
            size="sm"
            disabled={!canSubmit}
          >
            {submitLabel}
          </Button>
        </div>
      </div>
    </form>
  )
}
