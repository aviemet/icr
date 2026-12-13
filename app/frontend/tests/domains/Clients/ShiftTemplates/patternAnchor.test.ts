import dayjs from "dayjs"
import { describe, expect, it } from "vitest"

import { entriesToEvents } from "@/domains/Clients/ShiftTemplates/entryEventMapping"
import { patternDayDate, patternWeekStart, PATTERN_ANCHOR_MONDAY } from "@/domains/Clients/ShiftTemplates/patternAnchor"
import { createPatternLocalizer } from "@/domains/Clients/ShiftTemplates/patternLocalizer"

describe("patternAnchor", () => {
	it("paints each weekday into the company week that contains the pattern Monday", () => {
		expect(patternWeekStart(0).getDay()).toBe(0)
		expect(patternWeekStart(1).getDay()).toBe(1)
		expect(patternDayDate(0, 0).getDay()).toBe(0)
		expect(patternDayDate(1, 0).getDay()).toBe(1)
		expect(patternDayDate(0, 1).getDay()).toBe(0)
		expect(patternDayDate(1, 1).getDay()).toBe(1)

		const sundayLocalizer = createPatternLocalizer(0)
		const mondayLocalizer = createPatternLocalizer(1)
		expect(sundayLocalizer.weekdays()[0]).toBe("Sunday")
		expect(mondayLocalizer.weekdays()[0]).toBe("Monday")
		expect(sundayLocalizer.firstVisibleDay(PATTERN_ANCHOR_MONDAY, "weekStrip").getDay()).toBe(0)
		expect(mondayLocalizer.firstVisibleDay(PATTERN_ANCHOR_MONDAY, "weekStrip").getDay()).toBe(1)

		const sundayEvents = entriesToEvents([
			{ day_of_week: 0, starts_at: "10:00:00", ends_at: "18:00:00", employee_id: "emp-1", service_type_id: "regular" },
			{ day_of_week: 1, starts_at: "09:00:00", ends_at: "15:00:00", employee_id: "emp-1", service_type_id: "regular" },
		], { client: { color_mappings: {}, custom_attendant_colors: false }, employees: [], serviceTypes: [], firstDayOfWeek: 0 })
		const sundayDays = sundayLocalizer.visibleDays(PATTERN_ANCHOR_MONDAY, "weekStrip")
		expect(sundayDays.some(day => dayjs(day).isSame(sundayEvents[0].start, "day"))).toBe(true)
		expect(sundayDays.some(day => dayjs(day).isSame(sundayEvents[1].start, "day"))).toBe(true)
		expect(dayjs(sundayEvents[0].start).day()).toBe(0)
		expect(dayjs(sundayEvents[1].start).day()).toBe(1)

		const mondayEvents = entriesToEvents([
			{ day_of_week: 0, starts_at: "10:00:00", ends_at: "18:00:00", employee_id: "emp-1", service_type_id: "regular" },
			{ day_of_week: 1, starts_at: "09:00:00", ends_at: "15:00:00", employee_id: "emp-1", service_type_id: "regular" },
		], { client: { color_mappings: {}, custom_attendant_colors: false }, employees: [], serviceTypes: [], firstDayOfWeek: 1 })
		const mondayDays = mondayLocalizer.visibleDays(PATTERN_ANCHOR_MONDAY, "weekStrip")
		expect(mondayDays.some(day => dayjs(day).isSame(mondayEvents[0].start, "day"))).toBe(true)
		expect(mondayDays.some(day => dayjs(day).isSame(mondayEvents[1].start, "day"))).toBe(true)
	})
})
