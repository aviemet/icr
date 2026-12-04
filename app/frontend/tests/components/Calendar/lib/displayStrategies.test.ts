import dayjs from "dayjs"
import { describe, expect, it } from "vitest"

import { BaseCalendarEvent } from "@/components/Calendar"
import { groupedEventsForPeriod } from "@/components/Calendar/lib/eventLayout/eventGrouping"
import { dayJsLocalizer } from "@/components/Calendar/lib/localizers"
import { AgendaStackStrategy } from "@/components/Calendar/views/Agenda/displayStrategies/stack"
import { MonthSplitStrategy } from "@/components/Calendar/views/Month/displayStrategies/split"
import { MonthStackStrategy } from "@/components/Calendar/views/Month/displayStrategies/stack"

const localizer = dayJsLocalizer(dayjs)

const buildEvent = (id: number, start: Date, end: Date, allDay = false): BaseCalendarEvent => ({
	id,
	title: `Event ${id}`,
	start,
	end,
	allDay,
})

describe("MonthStackStrategy", () => {
	const strategy = new MonthStackStrategy({ localizer })

	it("renders a single-day event as a one-column indicator in its weekday column", () => {
		const [details] = strategy.processEvent(buildEvent(1, new Date(2026, 10, 11, 9, 0), new Date(2026, 10, 11, 17, 0)))

		expect(details.displayProperties.columnStart).toBe(4)
		expect(details.displayProperties.columnSpan).toBe(1)
		expect(details.displayProperties.className).toContain("indicator")
	})

	it("renders a multi-day event inside one week as a single filled span", () => {
		const details = strategy.processEvent(buildEvent(1, new Date(2026, 10, 9, 9, 0), new Date(2026, 10, 11, 17, 0)))

		expect(details).toHaveLength(1)
		expect(details[0].displayProperties.columnStart).toBe(2)
		expect(details[0].displayProperties.columnSpan).toBe(3)
		expect(details[0].displayProperties.className).toContain("filled")
	})

	it("splits an event that crosses the Saturday to Sunday boundary into one segment per week", () => {
		const details = strategy.processEvent(buildEvent(1, new Date(2026, 10, 13, 9, 0), new Date(2026, 10, 16, 17, 0)))

		expect(details).toHaveLength(2)
		expect(details[0].displayProperties.columnStart).toBe(6)
		expect(details[0].displayProperties.columnSpan).toBe(2)
		expect(details[1].displayProperties.columnStart).toBe(1)
		expect(details[1].displayProperties.columnSpan).toBe(2)
		expect(details.every(item => item.event.id === 1)).toBe(true)
	})

	it("orders all-day events first, then longer spans, then earlier starts", () => {
		const shortEarly = strategy.processEvent(buildEvent(1, new Date(2026, 10, 9, 8, 0), new Date(2026, 10, 9, 9, 0)))[0]
		const shortLate = strategy.processEvent(buildEvent(2, new Date(2026, 10, 9, 14, 0), new Date(2026, 10, 9, 15, 0)))[0]
		const long = strategy.processEvent(buildEvent(3, new Date(2026, 10, 9, 12, 0), new Date(2026, 10, 10, 12, 0)))[0]
		const allDay = strategy.processEvent(buildEvent(4, new Date(2026, 10, 9, 0, 0), new Date(2026, 10, 9, 23, 59), true))[0]

		const ordered = [shortLate, shortEarly, long, allDay]
			.sort((first, second) => strategy.compare(first, second))
			.map(details => details.event.id)

		expect(ordered).toEqual([4, 3, 1, 2])
	})
})

describe("MonthSplitStrategy", () => {
	const strategy = new MonthSplitStrategy({ localizer })

	it("emits one single-column segment per day for a timed multi-day event", () => {
		const details = strategy.processEvent(buildEvent(1, new Date(2026, 10, 9, 22, 0), new Date(2026, 10, 11, 6, 0)))

		expect(details.map(item => item.displayProperties.columnStart)).toEqual([2, 3, 4])
		expect(details.every(item => item.displayProperties.columnSpan === 1)).toBe(true)
	})

	it("emits one segment for a one-day all-day event", () => {
		const details = strategy.processEvent(buildEvent(1, new Date(2026, 10, 9, 0, 0), new Date(2026, 10, 9, 23, 59), true))

		expect(details).toHaveLength(1)
		expect(details[0].displayProperties.columnSpan).toBe(1)
	})
})

describe("AgendaStackStrategy", () => {
	const strategy = new AgendaStackStrategy({ localizer })

	it("sorts all-day first, then by start, then longer duration first", () => {
		const late = strategy.processEvent(buildEvent(1, new Date(2026, 10, 9, 14, 0), new Date(2026, 10, 9, 15, 0)))[0]
		const earlyShort = strategy.processEvent(buildEvent(2, new Date(2026, 10, 9, 8, 0), new Date(2026, 10, 9, 9, 0)))[0]
		const earlyLong = strategy.processEvent(buildEvent(3, new Date(2026, 10, 9, 8, 0), new Date(2026, 10, 9, 12, 0)))[0]
		const allDay = strategy.processEvent(buildEvent(4, new Date(2026, 10, 9, 0, 0), new Date(2026, 10, 9, 23, 59), true))[0]

		const ordered = [late, earlyShort, earlyLong, allDay]
			.sort((first, second) => strategy.compare(first, second))
			.map(details => details.event.id)

		expect(ordered).toEqual([4, 3, 2, 1])
	})
})

describe("groupedEventsForPeriod", () => {
	const strategy = new MonthStackStrategy({ localizer })
	const date = new Date(2026, 10, 15, 12, 0)

	it("groups visible events by start day in strategy order and drops events outside the visible month grid", () => {
		const events = [
			buildEvent(1, new Date(2026, 10, 9, 14, 0), new Date(2026, 10, 9, 15, 0)),
			buildEvent(2, new Date(2026, 10, 9, 8, 0), new Date(2026, 10, 9, 9, 0)),
			buildEvent(3, new Date(2026, 10, 10, 8, 0), new Date(2026, 10, 10, 9, 0)),
			buildEvent(4, new Date(2027, 2, 1, 8, 0), new Date(2027, 2, 1, 9, 0)),
		]

		const grouped = groupedEventsForPeriod(events, date, "month", localizer, strategy)

		expect(grouped.size).toBe(2)
		const mondayKey = new Date(2026, 10, 9).toISOString()
		const tuesdayKey = new Date(2026, 10, 10).toISOString()
		expect([...grouped.get(mondayKey)!].map(item => item.event.id)).toEqual([2, 1])
		expect([...grouped.get(tuesdayKey)!].map(item => item.event.id)).toEqual([3])
	})
})
