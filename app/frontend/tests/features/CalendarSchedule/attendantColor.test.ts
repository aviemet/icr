import { describe, expect, it } from "vitest"

import { attendantColor, CATEGORY_EVENT_COLOR, shiftEventColor, type ColorMappedClient } from "@/features/CalendarSchedule"

const employee = { id: "employee-1", color: "#111111" }

function client(custom: boolean, mapped: Record<string, string> = {}): ColorMappedClient {
	return { custom_attendant_colors: custom, color_mappings: { employees: mapped } }
}

describe("attendantColor", () => {
	it("follows the employee color while custom colors are off, even with a saved map", () => {
		expect(attendantColor(client(false, { "employee-1": "#abcdef" }), employee)).toBe("#111111")
	})

	it("uses the client's mapped color while custom colors are on", () => {
		expect(attendantColor(client(true, { "employee-1": "#abcdef" }), employee)).toBe("#abcdef")
	})

	it("falls back to the employee color for an employee outside the map", () => {
		expect(attendantColor(client(true, { "employee-2": "#abcdef" }), employee)).toBe("#111111")
	})

	it("resolves the same employee differently per client", () => {
		const first = client(true, { "employee-1": "#aaaaaa" })
		const second = client(true, { "employee-1": "#bbbbbb" })

		expect(attendantColor(first, employee)).toBe("#aaaaaa")
		expect(attendantColor(second, employee)).toBe("#bbbbbb")
	})
})

describe("shiftEventColor", () => {
	it("prefers the attendant color over the service type color", () => {
		expect(shiftEventColor({
			client: client(true, { "employee-1": "#abcdef" }),
			employee,
			serviceTypeColor: "#222222",
			isShift: true,
		})).toBe("#abcdef")
	})

	it("uses the service type color for a shift without an employee", () => {
		expect(shiftEventColor({ client: client(true), employee: undefined, serviceTypeColor: "#222222", isShift: true })).toBe("#222222")
	})

	it("uses the category color for a non-shift event and leaves open shifts unset", () => {
		expect(shiftEventColor({ client: client(false), employee: undefined, serviceTypeColor: undefined, isShift: false }))
			.toBe(CATEGORY_EVENT_COLOR)
		expect(shiftEventColor({ client: client(false), employee: undefined, serviceTypeColor: undefined, isShift: true }))
			.toBeUndefined()
	})
})
