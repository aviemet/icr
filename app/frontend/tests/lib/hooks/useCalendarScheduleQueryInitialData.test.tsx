import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { renderHook, waitFor } from "@testing-library/react"
import { type ReactNode } from "react"
import { describe, expect, it, vi } from "vitest"

import { type VIEW_NAMES } from "@/components/Calendar/views"
import { useCalendarScheduleQueryInitialData } from "@/lib/hooks/useCalendarScheduleQueryInitialData"

const initialSchedules = { shifts: ["server"] }

function renderWithClient(
	props: { date: Date, view: VIEW_NAMES, timezone: string },
	search = "?date=2026-11-09&view=week",
) {
	const queryClient = new QueryClient()
	const invalidate = vi.spyOn(queryClient, "invalidateQueries")
	const wrapper = ({ children }: { children: ReactNode }) => (
		<QueryClientProvider client={ queryClient }>{ children }</QueryClientProvider>
	)

	const hook = renderHook(
		(current: typeof props) => useCalendarScheduleQueryInitialData(
			"schedule",
			new URLSearchParams(search),
			current.date,
			current.view,
			current.timezone,
			initialSchedules,
		),
		{ wrapper, initialProps: props },
	)

	return { ...hook, invalidate }
}

const serverRange = { date: new Date(2026, 10, 9, 12), view: "week" as VIEW_NAMES, timezone: "America/Los_Angeles" }

describe("useCalendarScheduleQueryInitialData", () => {
	it("serves the server payload while the calendar shows the hydrated range", () => {
		const { result } = renderWithClient(serverRange)

		expect(result.current).toBe(initialSchedules)
	})

	it("drops the server payload for good once the calendar leaves the hydrated range", async () => {
		const { result, rerender } = renderWithClient(serverRange)

		rerender({ ...serverRange, date: new Date(2026, 10, 16, 12) })
		await waitFor(() => expect(result.current).toBeUndefined())

		rerender(serverRange)
		await waitFor(() => expect(result.current).toBeUndefined())
	})

	it("treats a different view or timezone as a different range", () => {
		const otherView = renderWithClient({ ...serverRange, view: "day" })
		const otherZone = renderWithClient({ ...serverRange, timezone: "UTC" }, "?date=2026-11-09&view=week")

		expect(otherView.result.current).toBeUndefined()
		expect(otherZone.result.current).toBe(initialSchedules)
	})

	it("invalidates the hydrated query when leaving the range", async () => {
		const { rerender, invalidate } = renderWithClient(serverRange)

		rerender({ ...serverRange, date: new Date(2026, 10, 16, 12) })

		await waitFor(() => expect(invalidate).toHaveBeenCalledTimes(1))
		expect(invalidate.mock.calls[0][0]).toMatchObject({ queryKey: ["schedule", expect.objectContaining({ view: "week" })], exact: true })
	})
})
