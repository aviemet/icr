import { describe, expect, it } from "vitest"

import {
	defaultEmployeeId,
	employeeOptionsFromEmployees,
	resolveSelectedEmployeeId,
	shiftsForEmployee,
} from "@/domains/PayPeriods/clientShiftEmployees"

function reviewShift(
	overrides: Partial<Schema.ShiftsReview> & Pick<Schema.ShiftsReview, "id" | "employee_id" | "employee_name">,
): Schema.ShiftsReview {
	return {
		calendar_event_id: "event-1",
		client_name: "Client",
		client_slug: "client",
		created_at: new Date("2024-03-18T09:00:00Z"),
		ends_at: new Date("2024-03-18T17:00:00Z"),
		ihss: false,
		is_recurring: false,
		shift_note_status: "missing",
		service_type: {
			id: "st-1",
			active: true,
			assignable: true,
			allows_shift_notes: false,
			billable: true,
			counts_toward_coverage: true,
			color: "#15803D",
			name: "Direct",
			payable: true,
			position: 0,
			requires_notes: false,
			slug: "direct",
			system: false,
			tracks_mileage: false,
		},
		service_type_id: "st-1",
		shift_id: overrides.id,
		starts_at: new Date("2024-03-18T09:00:00Z"),
		updated_at: new Date("2024-03-18T09:00:00Z"),
		...overrides,
		shift_notes_allowed: overrides.shift_notes_allowed ?? false,
		shift_note_required_missing: overrides.shift_note_required_missing ?? false,
		shift_note_submitted_late: overrides.shift_note_submitted_late ?? false,
	}
}

describe("employeeOptionsFromEmployees", () => {
	it("returns employees sorted by name", () => {
		const options = employeeOptionsFromEmployees([
			{ id: "b", name: "Blake", slug: "blake" },
			{ id: "a", name: "Ava", slug: "ava" },
		])

		expect(options).toEqual([
			{ value: "a", label: "Ava" },
			{ value: "b", label: "Blake" },
		])
	})
})

describe("defaultEmployeeId", () => {
	it("prefers an employee with pending shifts", () => {
		const shifts = [
			reviewShift({
				id: "1",
				employee_id: "a",
				employee_name: "Ava",
				facilitator_approved_at: new Date("2024-03-19"),
			}),
			reviewShift({
				id: "2",
				employee_id: "b",
				employee_name: "Blake",
			}),
		]
		const options = employeeOptionsFromEmployees([
			{ id: "a", name: "Ava", slug: "ava" },
			{ id: "b", name: "Blake", slug: "blake" },
		])

		expect(defaultEmployeeId(shifts, options)).toBe("b")
	})
})

describe("resolveSelectedEmployeeId", () => {
	it("keeps the current employee after their shifts are fully reviewed", () => {
		const shifts = [
			reviewShift({
				id: "1",
				employee_id: "a",
				employee_name: "Ava",
				facilitator_approved_at: new Date("2024-03-19"),
			}),
			reviewShift({
				id: "2",
				employee_id: "b",
				employee_name: "Blake",
			}),
		]
		const options = employeeOptionsFromEmployees([
			{ id: "a", name: "Ava", slug: "ava" },
			{ id: "b", name: "Blake", slug: "blake" },
		])

		expect(resolveSelectedEmployeeId("a", shifts, options)).toBe("a")
		expect(resolveSelectedEmployeeId(null, shifts, options)).toBe("b")
	})
})

describe("shiftsForEmployee", () => {
	it("returns only shifts for the selected employee", () => {
		const shifts = [
			reviewShift({ id: "1", employee_id: "a", employee_name: "Ava" }),
			reviewShift({ id: "2", employee_id: "b", employee_name: "Blake" }),
		]

		expect(shiftsForEmployee(shifts, "a").map(shift => shift.id)).toEqual(["1"])
		expect(shiftsForEmployee(shifts, null)).toEqual([])
	})
})
