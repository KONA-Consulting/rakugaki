import { queryOptions } from "@tanstack/react-query"
import { getMentionCandidates } from "./server"

export const mentionCandidatesQueryOptions = (drawingId: string) =>
  queryOptions({
    queryKey: ["mention-candidates", drawingId] as const,
    queryFn: () => getMentionCandidates({ data: drawingId }),
    staleTime: 30_000,
  })
