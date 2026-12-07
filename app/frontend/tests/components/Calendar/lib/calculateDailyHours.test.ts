import dayjs from "dayjs"
import { describe, expect, it } from "vitest"

import { BaseCalendarEvent } from "@/components/Calendar"
import { calculateDailyHours, calculateDailyHoursByGroup } from "@/components/Calendar/lib/calculateDailyHours"
import { dayJsLocalizer } from "@/components/Calendar/lib/localizers"

const localizer = dayJsLocalizer(dayjs)

const buildEvent = (
	id: number,
	start: Date,
	end: Date,
	options: { allDay?: boolean, countsTowardDailyTotal?: boolean } = {},
): BaseCalendarEvent => ({
	id,
	title: `Event ${id}`,
	start,
	end,
	allDay: options.allDay,
	countsTowardDailyTotal: options.countsTowardDailyTotal,
})

const dayKey = (year: number, month: number, day: number) => new Date(year, month, day).toISOString()

describe("calculateDailyHours", () => {
	it("totals minutes for events that share a day", () => {
		const totals = calculateDailyHours([
			buildEvent(1, new Date(2026, 10, 9, 8, 0), new Date(2026, 10, 9, 12, 0)),
			buildEvent(2, new Date(2026, 10, 9, 13, 0), new Date(2026, 10, 9, 15, 30)),
		], localizer)

		expect(totals.get(dayKey(2026, 10, 9))).toBe(240 + 150)
	})

	it("splits an overnight event across both days at midnight", () => {
		const totals = calculateDailyHours([
			buildEvent(1, new Date(2026, 10, 9, 22, 0), new Date(2026, 10, 10, 6, 0)),
		], localizer)

		const firstDay = totals.get(dayKey(2026, 10, 9))
		const secondDay = totals.get(dayKey(2026, 10, 10))

		expect(firstDay).toBeGreaterThanOrEqual(119)
		expect(firstDay).toBeLessThanOrEqual(120)
		expect(secondDay).toBe(360)
		expect((firstDay ?? 0) + (secondDay ?? 0)).toBeGreaterThanOrEqual(479)
		expect((firstDay ?? 0) + (secondDay ?? 0)).toBeLessThanOrEqual(480)
	})

	it("excludes all-day events from the total", () => {
		const totals = calculateDailyHours([
			buildEvent(1, new Date(2026, 10, 9, 0, 0), new Date(2026, 10, 9, 23, 59), { allDay: true }),
			buildEvent(2, new Date(2026, 10, 9, 8, 0), new Date(2026, 10, 9, 12, 0), {
				countsTowardDailyTotal: true,
			}),
		], localizer)

		expect(totals.get(dayKey(2026, 10, 9))).toBe(240)
	})

	it("excludes events marked countsTowardDailyTotal false", () => {
		const totals = calculateDailyHours([
			buildEvent(1, new Date(2026, 10, 9, 8, 0), new Date(2026, 10, 9, 17, 0), {
				countsTowardDailyTotal: false,
			}),
			buildEvent(2, new Date(2026, 10, 9, 9, 0), new Date(2026, 10, 9, 11, 0), {
				countsTowardDailyTotal: true,
			}),
		], localizer)

		expect(totals.get(dayKey(2026, 10, 9))).toBe(120)
	})

	it("excludes derived open shift placeholders", () => {
		const totals = calculateDailyHours([
			{ ...buildEvent(1, new Date(2026, 10, 9, 8, 0), new Date(2026, 10, 9, 17, 0)), open: true },
			buildEvent(2, new Date(2026, 10, 9, 9, 0), new Date(2026, 10, 9, 11, 0), { countsTowardDailyTotal: true }),
		], localizer)

		expect(totals.get(dayKey(2026, 10, 9))).toBe(120)
	})

	it("counts overlapping coverage once", () => {
		const totals = calculateDailyHours([
			buildEvent(1, new Date(2026, 10, 9, 8, 0), new Date(2026, 10, 9, 16, 0), { countsTowardDailyTotal: true }),
			buildEvent(2, new Date(2026, 10, 9, 9, 0), new Date(2026, 10, 9, 15, 0), { countsTowardDailyTotal: true }),
			buildEvent(3, new Date(2026, 10, 9, 14, 0), new Date(2026, 10, 9, 18, 0), { countsTowardDailyTotal: true }),
		], localizer)

		expect(totals.get(dayKey(2026, 10, 9))).toBe(600)
	})

	it("returns an empty map without events", () => {
		expect(calculateDailyHours([], localizer).size).toBe(0)
	})
})

describe("calculateDailyHoursByGroup", () => {
	const groups = [{ id: "ada", label: "Ada" }, { id: "ben", label: "Ben" }]

	it("counts a shared shift in every group it covers", () => {
		const sharedShift: BaseCalendarEvent = {
			...buildEvent(1, new Date(2026, 10, 9, 8, 0), new Date(2026, 10, 9, 12, 0)),
			dailyTotalGroupIds: ["ada", "ben"],
		}

		const byGroup = calculateDailyHoursByGroup([sharedShift], localizer, groups)

		expect(byGroup.get("ada")?.get(dayKey(2026, 10, 9))).toBe(240)
		expect(byGroup.get("ben")?.get(dayKey(2026, 10, 9))).toBe(240)
	})

	it("merges overlap within a group and keeps other groups separate", () => {
		const byGroup = calculateDailyHoursByGroup([
			{ ...buildEvent(1, new Date(2026, 10, 9, 8, 0), new Date(2026, 10, 9, 12, 0)), dailyTotalGroupIds: ["ada", "ben"] },
			{ ...buildEvent(2, new Date(2026, 10, 9, 10, 0), new Date(2026, 10, 9, 14, 0)), dailyTotalGroupIds: ["ada"] },
		], localizer, groups)

		expect(byGroup.get("ada")?.get(dayKey(2026, 10, 9))).toBe(360)
		expect(byGroup.get("ben")?.get(dayKey(2026, 10, 9))).toBe(240)
	})

	it("omits events outside every group", () => {
		const byGroup = calculateDailyHoursByGroup([
			{ ...buildEvent(1, new Date(2026, 10, 9, 8, 0), new Date(2026, 10, 9, 12, 0)), dailyTotalGroupIds: ["other"] },
			buildEvent(2, new Date(2026, 10, 9, 8, 0), new Date(2026, 10, 9, 12, 0)),
		], localizer, groups)

		expect(byGroup.get("ada")?.size).toBe(0)
		expect(byGroup.get("ben")?.size).toBe(0)
	})
})
