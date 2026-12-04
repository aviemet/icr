import dayjs from "dayjs"
import { describe, expect, it } from "vitest"

import { dayJsLocalizer } from "@/components/Calendar/lib/localizers"

const sundayStart = dayJsLocalizer(dayjs, { firstDayOfWeek: 0 })
const mondayStart = dayJsLocalizer(dayjs, { firstDayOfWeek: 1 })

describe("dayJsLocalizer firstDayOfWeek", () => {
	it("starts the month grid on the configured weekday", () => {
		const december2026 = new Date(2026, 11, 15)

		expect(sundayStart.firstVisibleDay(december2026, "month").getDay()).toBe(0)
		expect(mondayStart.firstVisibleDay(december2026, "month").getDay()).toBe(1)
		expect(mondayStart.lastVisibleDay(december2026, "month").getDay()).toBe(0)
	})

	it("fills whole weeks regardless of the configured start", () => {
		const december2026 = new Date(2026, 11, 15)

		expect(sundayStart.visibleDays(december2026, "month").length % 7).toBe(0)
		expect(mondayStart.visibleDays(december2026, "month").length % 7).toBe(0)
	})

	it("lists weekday names beginning with the configured start", () => {
		expect(sundayStart.weekdays()[0]).toBe("Sunday")
		expect(mondayStart.weekdays()[0]).toBe("Monday")
		expect(mondayStart.weekdays()[6]).toBe("Sunday")
	})

	it("places each date in the column matching the configured start", () => {
		const sunday = new Date(2026, 11, 6)
		const monday = new Date(2026, 11, 7)

		expect(sundayStart.dayOfWeek(sunday)).toBe(0)
		expect(sundayStart.dayOfWeek(monday)).toBe(1)
		expect(mondayStart.dayOfWeek(monday)).toBe(0)
		expect(mondayStart.dayOfWeek(sunday)).toBe(6)
	})

	it("splits weeks at the configured start", () => {
		const sunday = new Date(2026, 11, 6, 12)
		const monday = new Date(2026, 11, 7, 12)

		expect(sundayStart.isSame(sunday, monday, "week")).toBe(true)
		expect(mondayStart.isSame(sunday, monday, "week")).toBe(false)
		expect(mondayStart.startOf(sunday, "week").getDay()).toBe(1)
		expect(mondayStart.endOf(monday, "week").getDay()).toBe(0)
	})
})
