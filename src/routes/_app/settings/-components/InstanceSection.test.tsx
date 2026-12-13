import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { render, screen } from "@testing-library/react"
import { InstanceSection } from "./InstanceSection"

vi.mock("@/features/instance/queries", () => ({
  instanceStatsQueryOptions: () => ({
    queryKey: ["instance-stats"],
    queryFn: async () => ({
      version: "0.15.2",
      userCount: 1,
      drawingCount: 0,
      storageBytes: 0,
    }),
  }),
}))

test("shows instance stats without upstream promo links", async () => {
  const client = new QueryClient()
  render(
    <QueryClientProvider client={client}>
      <InstanceSection />
    </QueryClientProvider>,
  )
  expect(await screen.findByText("v0.15.2")).toBeTruthy()
  expect(screen.queryByRole("link", { name: /GitHub|Release|Follow/i })).toBeNull()
})
