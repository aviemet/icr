import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { renderHook } from "@testing-library/react"
import { http, HttpResponse } from "msw"
import { type ReactNode } from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { Routes } from "@/lib"
import {
	useCreateClientCalendarEvent,
	useDeleteClientCalendarEvent,
	useUpdateClientCalendarEvent,
} from "@/queries/clients"
import { server } from "@/tests/helpers/mockServer"

const eventData = { calendar_event: { starts_at: "2026-11-09T09:00:00Z", ends_at: "2026-11-09T17:00:00Z" } }

describe("client calendar event mutations", () => {
	let queryClient: QueryClient
	let invalidate: ReturnType<typeof vi.spyOn>

	beforeEach(() => {
		queryClient = new QueryClient()
		invalidate = vi.spyOn(queryClient, "invalidateQueries")
	})

	const wrapper = ({ children }: { children: ReactNode }) => (
		<QueryClientProvider client={ queryClient }>{ children }</QueryClientProvider>
	)

	const invalidatedKeys = () => invalidate.mock.calls.map((call: unknown[]) => (call[0] as { queryKey: unknown[] }).queryKey)

	it("refreshes only the owning client's schedule after create", async () => {
		const onSuccess = vi.fn()
		const { result } = renderHook(() => useCreateClientCalendarEvent({ params: { slug: "ada-lovelace" }, onSuccess }), { wrapper })

		await result.current.mutateAsync(eventData)

		expect(invalidatedKeys()).toEqual([
			["clients/ada-lovelace/schedule"],
			["employees/ada-lovelace/schedule"],
			["households/ada-lovelace/schedule"],
		])
		expect(onSuccess).toHaveBeenCalledTimes(1)
	})

	it("does not refresh a schedule when the mutation fails", async () => {
		server.use(http.post(Routes.apiCalendarEvents(), () => HttpResponse.json({ error: "nope" }, { status: 422 })))
		const { result } = renderHook(() => useCreateClientCalendarEvent({ params: { slug: "ada-lovelace" } }), { wrapper })

		await expect(result.current.mutateAsync(eventData)).rejects.toThrow()

		expect(invalidate).not.toHaveBeenCalled()
	})

	it("refreshes the client schedule after update", async () => {
		const { result } = renderHook(() => useUpdateClientCalendarEvent({ params: { slug: "ada-lovelace", id: "123" } }), { wrapper })

		await result.current.mutateAsync(eventData)

		expect(invalidatedKeys()).toEqual([
			["clients/ada-lovelace/schedule"],
			["employees/ada-lovelace/schedule"],
			["households/ada-lovelace/schedule"],
		])
	})

	describe("delete", () => {
		const captureDelete = () => {
			const requests: string[] = []
			server.use(http.delete(Routes.apiCalendarEvent("123"), ({ request }) => {
				requests.push(new URL(request.url).search)
				return new HttpResponse(null, { status: 204 })
			}))
			return requests
		}

		it("sends a bare delete when no scope is given and refreshes the schedule", async () => {
			const searches = captureDelete()
			const { result } = renderHook(() => useDeleteClientCalendarEvent({ params: { slug: "ada-lovelace", id: "123" } }), { wrapper })

			await result.current.mutateAsync()

			expect(searches).toEqual([""])
			expect(invalidatedKeys()).toEqual([
				["clients/ada-lovelace/schedule"],
				["employees/ada-lovelace/schedule"],
				["households/ada-lovelace/schedule"],
			])
		})

		it("passes the edit scope and occurrence start as query params", async () => {
			const searches = captureDelete()
			const { result } = renderHook(() => useDeleteClientCalendarEvent({ params: { slug: "ada-lovelace", id: "123" } }), { wrapper })

			await result.current.mutateAsync({ edit_scope: "future", occurrence_starts_at: "2026-11-16T09:00:00Z" })

			const params = new URLSearchParams(searches[0])
			expect(params.get("edit_scope")).toBe("future")
			expect(params.get("occurrence_starts_at")).toBe("2026-11-16T09:00:00Z")
		})

		it("rejects when the server does not answer 204", async () => {
			server.use(http.delete(Routes.apiCalendarEvent("123"), () => HttpResponse.json({}, { status: 200 })))
			const { result } = renderHook(() => useDeleteClientCalendarEvent({ params: { slug: "ada-lovelace", id: "123" } }), { wrapper })

			await expect(result.current.mutateAsync()).rejects.toThrow()
			expect(invalidate).not.toHaveBeenCalled()
		})
	})
})
