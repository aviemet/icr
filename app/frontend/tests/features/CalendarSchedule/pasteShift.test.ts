import { describe, expect, it } from "vitest"

import { type BaseCalendarEvent } from "@/components/Calendar"
import {
	copiedShiftFromEvent,
	pasteErrorMessage,
	pasteShiftPayload,
	pasteTimesForContext,
	type CopiedShift,
} from "@/features/CalendarSchedule/pasteShift"
import { categorySlug } from "@/lib"

function employeeShiftEvent(): BaseCalendarEvent {
	return {
		id: "event-1",
		title: "Client Name",
		start: new Date(2026, 0, 1, 8, 0),
		end: new Date(2026, 0, 1, 16, 0),
		resources: {
			client: { id: "client-1", slug: "client-1" },
			employee: { id: "employee-1", slug: "employee-1", name: "Maria" },
			shift: { id: "shift-1", employee_id: "employee-1", service_type_id: "regular" },
			event_notes: { text: "  Bring lunch  " },
		},
	}
}

function copiedEmployeeShift(): CopiedShift {
	const copiedShift = copiedShiftFromEvent(employeeShiftEvent())
	if(!copiedShift) throw new Error("Expected a copied shift")
	return copiedShift
}

describe("copiedShiftFromEvent", () => {
	it("reads the assignee, clients, service type, and notes from an employee shift", () => {
		expect(copiedEmployeeShift()).toEqual(expect.objectContaining({
			employeeId: "employee-1",
			supportContactId: "",
			serviceTypeId: "regular",
			clientIds: ["client-1"],
			notes: "Bring lunch",
			assigneeLabel: "Maria",
			durationMs: 8 * 60 * 60 * 1000,
		}))
	})

	it("prefers the full household client set over the primary client", () => {
		const event: BaseCalendarEvent = {
			...employeeShiftEvent(),
			resources: {
				client: { id: "client-1", slug: "client-1" },
				clients: [{ id: "client-1" }, { id: "client-2" }],
				employee: { id: "employee-1", slug: "employee-1", name: "Maria" },
				shift: { id: "shift-1", employee_id: "employee-1", service_type_id: "regular" },
			},
		}

		expect(copiedShiftFromEvent(event)?.clientIds).toEqual(["client-1", "client-2"])
	})

	it("reads a natural support shift", () => {
		const event: BaseCalendarEvent = {
			...employeeShiftEvent(),
			resources: {
				client: { id: "client-1", slug: "client-1" },
				employee: {},
				support_contact: { id: "support-1", name: "Aunt Bea" },
				shift: { id: "shift-1", employee_id: "", service_type_id: "regular" },
			},
		}

		const copiedShift = copiedShiftFromEvent(event)
		expect(copiedShift).toEqual(expect.objectContaining({
			employeeId: "",
			supportContactId: "support-1",
			assigneeLabel: "Aunt Bea",
		}))
	})

	it("returns null for a non-shift event", () => {
		const event: BaseCalendarEvent = {
			...employeeShiftEvent(),
			resources: {
				client: { id: "client-1", slug: "client-1" },
				employee: {},
				category: { slug: "appointment", name: "Appointment" },
				shift: { id: "", employee_id: "", service_type_id: "" },
			},
		}

		expect(copiedShiftFromEvent(event)).toBeNull()
	})

	it("returns null when the assignee has no id to post", () => {
		const event: BaseCalendarEvent = {
			...employeeShiftEvent(),
			resources: {
				client: { id: "client-1", slug: "client-1" },
				employee: { slug: "employee-1", name: "Maria" },
				shift: { id: "shift-1", employee_id: "", service_type_id: "regular" },
			},
		}

		expect(copiedShiftFromEvent(event)).toBeNull()
	})
})

describe("pasteTimesForContext", () => {
	it("keeps the original clock times on the clicked day in month view", () => {
		const copiedShift = copiedEmployeeShift()

		const { startsAt, endsAt } = pasteTimesForContext(copiedShift, { date: new Date(2026, 0, 5) })

		expect(startsAt).toEqual(new Date(2026, 0, 5, 8, 0))
		expect(endsAt).toEqual(new Date(2026, 0, 5, 16, 0))
	})

	it("starts at the clicked slot and keeps the duration in week view", () => {
		const copiedShift = copiedEmployeeShift()

		const { startsAt, endsAt } = pasteTimesForContext(copiedShift, {
			date: new Date(2026, 0, 5),
			time: new Date(2026, 0, 5, 13, 0),
		})

		expect(startsAt).toEqual(new Date(2026, 0, 5, 13, 0))
		expect(endsAt).toEqual(new Date(2026, 0, 5, 21, 0))
	})

	it("keeps an overnight shift as one shift ending the next day", () => {
		const overnightShift = copiedEmployeeShift()
		const copiedOvernightShift: CopiedShift = {
			...overnightShift,
			startsAt: new Date(2026, 0, 1, 22, 0),
			endsAt: new Date(2026, 0, 2, 6, 0),
			durationMs: 8 * 60 * 60 * 1000,
		}

		const { startsAt, endsAt } = pasteTimesForContext(copiedOvernightShift, { date: new Date(2026, 0, 5) })

		expect(startsAt).toEqual(new Date(2026, 0, 5, 22, 0))
		expect(endsAt).toEqual(new Date(2026, 0, 6, 6, 0))
	})
})

describe("pasteShiftPayload", () => {
	it("builds a new shift event payload for the copied clients", () => {
		const copiedShift = copiedEmployeeShift()
		const startsAt = new Date(2026, 0, 5, 8, 0)
		const endsAt = new Date(2026, 0, 5, 16, 0)

		expect(pasteShiftPayload(copiedShift, startsAt, endsAt)).toEqual({
			calendar_event: {
				category_slug: categorySlug("Calendar::Event", "Shift"),
				all_day: false,
				starts_at: startsAt.toISOString(),
				ends_at: endsAt.toISOString(),
				notes: "Bring lunch",
				shift_attributes: {
					employee_id: "employee-1",
					support_contact_id: "",
					service_type_id: "regular",
				},
				event_participants_attributes: [
					{ participant_type: "Client", participant_id: "client-1" },
				],
			},
		})
	})
})

describe("pasteErrorMessage", () => {
	it("prefers the base error from the API", () => {
		const error = {
			response: {
				data: {
					errors: {
						base: "That pay period is finalized",
						starts_at: ["Start has already been taken"],
					},
				},
			},
		}

		expect(pasteErrorMessage(error)).toBe("That pay period is finalized")
	})

	it("falls back to the first field error", () => {
		const error = {
			response: {
				data: {
					errors: { starts_at: ["Employee already has a shift then"] },
				},
			},
		}

		expect(pasteErrorMessage(error)).toBe("Employee already has a shift then")
	})

	it("returns undefined for errors without an API body", () => {
		expect(pasteErrorMessage(new Error("Network Error"))).toBeUndefined()
		expect(pasteErrorMessage("boom")).toBeUndefined()
	})
})
