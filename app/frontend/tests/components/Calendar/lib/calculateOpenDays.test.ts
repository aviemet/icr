import dayjs from "dayjs"
import { describe, expect, it } from "vitest"

import { BaseCalendarEvent } from "@/components/Calendar"
import { calculateOpenDays } from "@/components/Calendar/lib/calculateOpenDays"
import { dayJsLocalizer } from "@/components/Calendar/lib/localizers"

const localizer = dayJsLocalizer(dayjs)

const buildEvent = (id: number, start: Date, end: Date, open: boolean): BaseCalendarEvent => ({
	id,
	title: `Event ${id}`,
	start,
	end,
	open,
})

const dayKey = (year: number, month: number, day: number) => new Date(year, month, day).toISOString()

describe("calculateOpenDays", () => {
	it("flags only days that contain an open placeholder", () => {
		const openDays = calculateOpenDays([
			buildEvent(1, new Date(2026, 10, 9, 15, 0), new Date(2026, 10, 9, 18, 0), true),
			buildEvent(2, new Date(2026, 10, 10, 8, 0), new Date(2026, 10, 10, 16, 0), false),
		], localizer)

		expect([...openDays]).toEqual([dayKey(2026, 10, 9)])
	})

	it("keeps a placeholder ending at midnight on its own day", () => {
		const openDays = calculateOpenDays([
			buildEvent(1, new Date(2026, 10, 9, 18, 0), new Date(2026, 10, 10, 0, 0), true),
		], localizer)

		expect([...openDays]).toEqual([dayKey(2026, 10, 9)])
	})
})
