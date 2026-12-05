import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { renderHook } from "@testing-library/react"
import { http, HttpResponse } from "msw"
import { type ReactNode } from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { Routes } from "@/lib"
import { useCreateCalendarEvent, useDeleteCalendarEvent, useUpdateCalendarEvent } from "@/queries/calendarEvents"
import { server } from "@/tests/helpers/mockServer"

const eventData = { calendar_event: { starts_at: "2026-11-09T09:00:00Z", ends_at: "2026-11-09T17:00:00Z" } }

describe("calendar event mutation cache invalidation", () => {
	let queryClient: QueryClient
	let invalidate: ReturnType<typeof vi.spyOn>

	beforeEach(() => {
		queryClient = new QueryClient()
		invalidate = vi.spyOn(queryClient, "invalidateQueries")
	})

	const wrapper = ({ children }: { children: ReactNode }) => (
		<QueryClientProvider client={ queryClient }>{ children }</QueryClientProvider>
	)

	it("invalidates every calendar_events query after create, update and delete", async () => {
		server.use(http.delete(Routes.apiCalendarEvent("123"), () => new HttpResponse(null, { status: 204 })))
		queryClient.setQueryData(["clients/ada/schedule"], [])

		const create = renderHook(() => useCreateCalendarEvent(), { wrapper })
		const update = renderHook(() => useUpdateCalendarEvent({ params: { id: "123" } }), { wrapper })
		const remove = renderHook(() => useDeleteCalendarEvent({ params: { id: "123" } }), { wrapper })

		await create.result.current.mutateAsync(eventData)
		await update.result.current.mutateAsync(eventData)
		await remove.result.current.mutateAsync()

		expect(invalidate.mock.calls.map((call: unknown[]) => call[0])).toEqual([
			{ queryKey: ["calendar_events"] },
			{ predicate: expect.any(Function) },
			{ queryKey: ["calendar_events"] },
			{ predicate: expect.any(Function) },
			{ queryKey: ["calendar_events"] },
			{ predicate: expect.any(Function) },
		])

		const schedulePredicate = invalidate.mock.calls[1]?.[0]?.predicate as ((query: { queryKey: unknown[] }) => boolean)
		expect(schedulePredicate({ queryKey: ["clients/ada/schedule"] })).toBe(true)
		expect(schedulePredicate({ queryKey: ["calendar_events"] })).toBe(false)
	})

	it("leaves the cache alone when the delete is rejected", async () => {
		server.use(http.delete(Routes.apiCalendarEvent("123"), () => HttpResponse.json({}, { status: 403 })))
		const { result } = renderHook(() => useDeleteCalendarEvent({ params: { id: "123" } }), { wrapper })

		await expect(result.current.mutateAsync()).rejects.toThrow()

		expect(invalidate).not.toHaveBeenCalled()
	})
})
