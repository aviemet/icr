import { describe, expect, it } from "vitest"

import {
	occupiedDayKeys,
	shiftOccupiesDay,
	templateMonthWeeks,
	templateWeekDays,
	templateWeekStart,
	weekBlocked,
	weekHasShifts,
	weekStartKey,
} from "@/domains/Clients/ShiftTemplates/applyWeeks"

describe("applyWeeks", () => {
	it("starts a template week on the company first day", () => {
		expect(weekStartKey(new Date(2030, 0, 9), 0)).toBe("2030-01-06")
		expect(weekStartKey(new Date(2030, 0, 13), 0)).toBe("2030-01-13")
		expect(templateWeekStart(new Date(2030, 0, 7), 0).getDay()).toBe(0)
		expect(weekStartKey(new Date(2030, 0, 9), 1)).toBe("2030-01-07")
		expect(templateWeekStart(new Date(2030, 0, 7), 1).getDay()).toBe(1)
	})

	it("builds company weeks that cover the displayed month", () => {
		const sundayWeeks = templateMonthWeeks(new Date(2030, 0, 15), 0)
		expect(weekStartKey(sundayWeeks[0][0], 0)).toBe("2029-12-30")
		expect(sundayWeeks.every(week => week.length === 7)).toBe(true)
		expect(sundayWeeks.some(week => week.some(day => day.getMonth() === 0 && day.getDate() === 1))).toBe(true)
		expect(templateWeekDays(new Date(2030, 0, 9), 0).map(day => day.getDate())).toEqual([6, 7, 8, 9, 10, 11, 12])

		const mondayWeeks = templateMonthWeeks(new Date(2030, 0, 15), 1)
		expect(weekStartKey(mondayWeeks[0][0], 1)).toBe("2029-12-31")
		expect(templateWeekDays(new Date(2030, 0, 9), 1).map(day => day.getDate())).toEqual([7, 8, 9, 10, 11, 12, 13])
	})

	it("marks a day occupied when a shift overlaps it, including overnight spill", () => {
		const overnight = {
			starts_at: "2030-01-08T22:00:00",
			ends_at: "2030-01-09T06:00:00",
			shift: { id: "shift-1" },
		}
		const appointment = {
			starts_at: "2030-01-10T09:00:00",
			ends_at: "2030-01-10T10:00:00",
			shift: null,
		}

		expect(shiftOccupiesDay(overnight, new Date(2030, 0, 8))).toBe(true)
		expect(shiftOccupiesDay(overnight, new Date(2030, 0, 9))).toBe(true)
		expect(shiftOccupiesDay(overnight, new Date(2030, 0, 10))).toBe(false)
		expect(shiftOccupiesDay(appointment, new Date(2030, 0, 10))).toBe(false)

		const week = templateWeekDays(new Date(2030, 0, 7), 0)
		const occupied = occupiedDayKeys([overnight, appointment], week)
		expect(occupied.has("2030-01-08")).toBe(true)
		expect(occupied.has("2030-01-09")).toBe(true)
		expect(occupied.has("2030-01-10")).toBe(false)
		expect(weekHasShifts(week, occupied)).toBe(true)
		expect(weekHasShifts(templateWeekDays(new Date(2030, 0, 14), 0), occupied)).toBe(false)
	})

	it("does not block the next week for a matching incoming overnight tail", () => {
		const overnight = {
			starts_at: "2030-01-12T22:00:00",
			ends_at: "2030-01-13T06:00:00",
			shift: { id: "shift-1", employee_id: "emp-1", service_type_id: "overnight" },
			clients: [{ id: "client-1" }],
		}
		const nextWeek = templateWeekDays(new Date(2030, 0, 13), 0)
		const entries = [{
			day_of_week: 6,
			starts_at: "22:00:00",
			ends_at: "06:00:00",
			employee_id: "emp-1",
			service_type_id: "overnight",
			client_ids: ["client-1"],
		}]

		expect(weekBlocked(nextWeek, [overnight], entries, 0)).toBe(false)
		expect(weekHasShifts(nextWeek, occupiedDayKeys([overnight], nextWeek))).toBe(true)
	})
})
