import { renderHook } from "@testing-library/react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { useEventTitleFormatter } from "@/lib/hooks/useEventTitleFormatter"

const settings = vi.hoisted(() => ({ shift_title_format: "{full_name} {start:HH:mm}-{end:HH:mm}" }))

vi.mock("@/lib/hooks", async (importOriginal) => ({
	...(await importOriginal<typeof import("@/lib/hooks")>()),
	usePageProps: () => ({ settings }),
}))

const start = new Date(2026, 10, 9, 9, 5)
const end = new Date(2026, 10, 9, 17, 30)

describe("useEventTitleFormatter", () => {
	beforeEach(() => {
		settings.shift_title_format = "{full_name} {start:HH:mm}-{end:HH:mm}"
	})

	it("fills name and time tokens from the configured template", () => {
		const { result } = renderHook(() => useEventTitleFormatter())

		expect(result.current({ start, end }, { first_name: "Ada", last_name: "Lovelace" })).toBe("Ada Lovelace 09:05-17:30")
	})

	it("keeps formatting tags around substituted values", () => {
		settings.shift_title_format = "[b]{start:HH:mm}[/b] [i]{full_name}[/i]"
		const { result } = renderHook(() => useEventTitleFormatter())

		expect(result.current({ start, end }, { first_name: "Ada", last_name: "Lovelace" })).toBe("[b]09:05[/b] [i]Ada Lovelace[/i]")
	})

	it("joins several people with commas and an ampersand", () => {
		settings.shift_title_format = "{full_name}"
		const { result } = renderHook(() => useEventTitleFormatter())

		const people = [
			{ first_name: "Ada", last_name: "Lovelace" },
			{ first_name: "Grace", last_name: "Hopper" },
			{ first_name: "Alan", last_name: "Turing" },
		]

		expect(result.current({ start, end }, people.slice(0, 2))).toBe("Ada Lovelace & Grace Hopper")
		expect(result.current({ start, end }, people)).toBe("Ada Lovelace, Grace Hopper, & Alan Turing")
	})

	it("puts a plain event label through the template with the start and end times", () => {
		const { result } = renderHook(() => useEventTitleFormatter())

		expect(result.current({ start, end }, "Day Program")).toBe("Day Program 09:05-17:30")
	})

	it("returns the event title untouched for all-day events", () => {
		const { result } = renderHook(() => useEventTitleFormatter())

		expect(result.current({ start, end, allDay: true, title: "Holiday" }, { first_name: "Ada" })).toBe("Holiday")
	})

	it("prefers display times over the event times", () => {
		const { result } = renderHook(() => useEventTitleFormatter())

		const title = result.current({ start, end }, { first_name: "Ada", last_name: "Lovelace" }, new Date(2026, 10, 9, 22, 0), new Date(2026, 10, 10, 6, 0))

		expect(title).toBe("Ada Lovelace 22:00-06:00")
	})

	it("falls back to a time-range title when the template has an invalid date format", () => {
		settings.shift_title_format = "{full_name} {start:-}"
		const { result } = renderHook(() => useEventTitleFormatter())

		const title = result.current({ start, end }, { first_name: "Ada", last_name: "Lovelace" })

		expect(title).toContain("Ada Lovelace")
		expect(title).toContain(" - ")
	})
})
