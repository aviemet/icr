import { router } from "@inertiajs/react"
import { act, renderHook } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { type ServerTableFilterField } from "@/components/Table/serverTableFilters"
import { useServerTableFilters } from "@/components/Table/useServerTableFilters"

const get = vi.spyOn(router, "get")

const fields: ServerTableFilterField[] = [
	{ param: "name", kind: "text" },
	{ param: "client_ids", kind: "multi" },
]

const only = ["rows", "pagination"]

const visitedUrl = () => new URL(get.mock.calls.at(-1)![0] as string)

describe("useServerTableFilters", () => {
	beforeEach(() => {
		vi.useFakeTimers()
		get.mockReset()
		get.mockImplementation(() => {})
		window.history.replaceState({}, "", "/employees")
	})

	afterEach(() => {
		vi.useRealTimers()
	})

	it("reads initial values from the URL", () => {
		window.history.replaceState({}, "", "/employees?name=ada&client_ids[]=1&client_ids[]=2&adv=true")

		const { result } = renderHook(() => useServerTableFilters({ fields, only }))

		expect(result.current.values).toEqual({ name: "ada", client_ids: ["1", "2"] })
	})

	it("debounces text changes into a single partial-reload visit", () => {
		const { result } = renderHook(() => useServerTableFilters({ fields, only, debounceMs: 300 }))

		act(() => result.current.setText("name", "a"))
		act(() => result.current.setText("name", "ad"))
		act(() => result.current.setText("name", "ada"))

		expect(result.current.values.name).toBe("ada")
		expect(get).not.toHaveBeenCalled()

		act(() => {
			vi.advanceTimersByTime(300)
		})

		expect(get).toHaveBeenCalledTimes(1)
		expect(visitedUrl().searchParams.get("name")).toBe("ada")
		expect(visitedUrl().searchParams.get("adv")).toBe("true")
		expect(get.mock.calls[0][2]).toMatchObject({ only, replace: true, preserveState: true })
	})

	it("visits immediately for multi-select changes and cancels a pending text visit", () => {
		const { result } = renderHook(() => useServerTableFilters({ fields, only, debounceMs: 300 }))

		act(() => result.current.setText("name", "ada"))
		act(() => result.current.setMulti("client_ids", ["7"]))

		expect(get).toHaveBeenCalledTimes(1)
		expect(visitedUrl().searchParams.getAll("client_ids[]")).toEqual(["7"])
		expect(visitedUrl().searchParams.get("name")).toBe("ada")

		act(() => {
			vi.advanceTimersByTime(1000)
		})
		expect(get).toHaveBeenCalledTimes(1)
	})

	it("starts from defaults and never visits when disabled", () => {
		window.history.replaceState({}, "", "/employees?name=ada")

		const { result } = renderHook(() => useServerTableFilters({ fields, only, enabled: false }))

		expect(result.current.values).toEqual({ name: "", client_ids: [] })

		act(() => result.current.setMulti("client_ids", ["7"]))
		act(() => {
			vi.advanceTimersByTime(1000)
		})

		expect(get).not.toHaveBeenCalled()
	})
})
