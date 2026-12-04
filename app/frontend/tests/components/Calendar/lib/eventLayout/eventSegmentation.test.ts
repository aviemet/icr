import dayjs from "dayjs"
import { describe, expect, it } from "vitest"

import { BaseCalendarEvent } from "@/components/Calendar"
import {
	spansWeekBorder,
	splitAtDayBoundaries,
	splitAtWeekBorders,
} from "@/components/Calendar/lib/eventLayout/eventSegmentation"
import { calculateGridPlacement } from "@/components/Calendar/lib/eventLayout/gridPlacement"
import { dayJsLocalizer } from "@/components/Calendar/lib/localizers"

const localizer = dayJsLocalizer(dayjs)

const buildEvent = (start: Date, end: Date): BaseCalendarEvent => ({ id: 1, title: "Event", start, end })

describe("splitAtWeekBorders", () => {
	it("returns one segment for an event within a week", () => {
		const event = buildEvent(new Date(2026, 10, 9, 9, 0), new Date(2026, 10, 11, 17, 0))

		const segments = splitAtWeekBorders(event, localizer)

		expect(spansWeekBorder(event, localizer)).toBe(false)
		expect(segments).toHaveLength(1)
		expect(segments[0].start).toEqual(event.start)
		expect(segments[0].end).toEqual(event.end)
	})

	it("cuts an event that crosses Saturday into Sunday into two week-aligned segments", () => {
		const event = buildEvent(new Date(2026, 10, 14, 20, 0), new Date(2026, 10, 15, 4, 0))

		const segments = splitAtWeekBorders(event, localizer)

		expect(spansWeekBorder(event, localizer)).toBe(true)
		expect(segments).toHaveLength(2)
		expect(segments[0].start).toEqual(event.start)
		expect(segments[0].end.getDate()).toBe(14)
		expect(segments[1].start).toEqual(new Date(2026, 10, 15, 0, 0))
		expect(segments[1].end).toEqual(event.end)
	})

	it("produces a segment per week for an event spanning three weeks", () => {
		const event = buildEvent(new Date(2026, 10, 9, 9, 0), new Date(2026, 10, 24, 9, 0))

		const segments = splitAtWeekBorders(event, localizer)

		expect(segments).toHaveLength(3)
		expect(segments[0].start).toEqual(event.start)
		expect(segments[2].end).toEqual(event.end)
	})
})

describe("splitAtDayBoundaries", () => {
	it("keeps a same-day event whole and records its display times", () => {
		const event = buildEvent(new Date(2026, 10, 9, 9, 0), new Date(2026, 10, 9, 17, 0))

		const segments = splitAtDayBoundaries(event, localizer)

		expect(segments).toEqual([{ event, displayStart: event.start, displayEnd: event.end }])
	})

	it("splits an overnight event at midnight keeping the original event on each segment", () => {
		const event = buildEvent(new Date(2026, 10, 9, 22, 0), new Date(2026, 10, 10, 6, 0))

		const segments = splitAtDayBoundaries(event, localizer)

		expect(segments).toHaveLength(2)
		expect(segments.every(segment => segment.event === event)).toBe(true)
		expect(segments[0].displayStart).toEqual(event.start)
		expect(segments[0].displayEnd.getDate()).toBe(9)
		expect(segments[1].displayStart).toEqual(new Date(2026, 10, 10, 0, 0))
		expect(segments[1].displayEnd).toEqual(event.end)
	})
})

describe("calculateGridPlacement", () => {
	it("starts at the weekday column and spans the days covered", () => {
		const event = buildEvent(new Date(2026, 10, 10, 9, 0), new Date(2026, 10, 12, 17, 0))

		expect(calculateGridPlacement(event, localizer)).toEqual({ columnStart: 3, columnSpan: 3 })
	})

	it("wraps the span when the end weekday precedes the start weekday", () => {
		const event = buildEvent(new Date(2026, 10, 13, 9, 0), new Date(2026, 10, 16, 17, 0))

		expect(calculateGridPlacement(event, localizer)).toEqual({ columnStart: 6, columnSpan: 4 })
	})
})
