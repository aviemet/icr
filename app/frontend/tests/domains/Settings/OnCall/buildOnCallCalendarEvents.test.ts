import dayjs from "dayjs"
import { describe, expect, it } from "vitest"

import { allDayBounds, buildOnCallCalendarEvents } from "@/domains/Settings/OnCall/buildOnCallCalendarEvents"
import { buildOnCallGaps } from "@/domains/Settings/OnCall/buildOnCallGaps"

const rotationPeriod: Schema.OnCallPeriod = {
	id: "period-1",
	source: "rotation",
	employee_id: "employee-1",
	employee_name: "Pok Clarke",
	employee_slug: "pok-clarke",
	employee_color: "#73a0f4",
	starts_at: "2026-12-07T08:00:00.000Z",
	ends_at: "2026-12-09T08:00:00.000Z",
}

const assignedPeriod: Schema.OnCallPeriod = {
	id: "period-2",
	source: "override",
	override_id: "override-1",
	employee_id: "employee-2",
	employee_name: "Ashley Schoen",
	employee_slug: "ashley-schoen",
	employee_color: "#f7ab33",
	starts_at: "2026-12-10T08:00:00.000Z",
	ends_at: "2026-12-11T08:00:00.000Z",
}

const options = { assignedLabel: "Assigned", unassignedLabel: "Unassigned" }

function paintedDays(start: Date, end: Date): string[] {
	const days: string[] = []
	let cursor = dayjs(start).startOf("day")
	const last = dayjs(end).startOf("day")

	while(cursor.isBefore(last) || cursor.isSame(last, "day")) {
		days.push(cursor.format("YYYY-MM-DD"))
		cursor = cursor.add(1, "day")
	}

	return days
}

describe("allDayBounds", () => {
	it("maps a midnight-aligned week to whole calendar days without the next handoff day", () => {
		const startsAt = new Date("2026-11-30T08:00:00.000Z")
		const endsAt = new Date("2026-12-07T08:00:00.000Z")
		const bounds = allDayBounds(startsAt, endsAt)
		const days = paintedDays(bounds.start, bounds.end)

		expect(days).toHaveLength(7)
		expect(days[0]).toBe(dayjs(startsAt).startOf("day").format("YYYY-MM-DD"))
		expect(days.at(-1)).toBe(dayjs(endsAt).startOf("day").subtract(1, "day").format("YYYY-MM-DD"))
	})

	it("gives abutting mid-day periods no shared calendar day", () => {
		const first = allDayBounds(
			new Date("2026-11-30T08:00:00.000Z"),
			new Date("2026-12-05T07:45:55.000Z"),
		)
		const second = allDayBounds(
			new Date("2026-12-05T07:45:55.000Z"),
			new Date("2026-12-07T08:00:00.000Z"),
		)
		const firstDays = new Set(paintedDays(first.start, first.end))
		const secondDays = paintedDays(second.start, second.end)

		expect(secondDays.some(day => firstDays.has(day))).toBe(false)
	})

	it("paints a single calendar day when the period stays inside one day", () => {
		const startsAt = new Date("2026-12-04T20:00:00.000Z")
		const endsAt = new Date("2026-12-04T22:00:00.000Z")
		const bounds = allDayBounds(startsAt, endsAt)

		expect(paintedDays(bounds.start, bounds.end)).toEqual([
			dayjs(startsAt).startOf("day").format("YYYY-MM-DD"),
		])
	})
})

describe("buildOnCallCalendarEvents", () => {
	const events = buildOnCallCalendarEvents([rotationPeriod, assignedPeriod], options)

	it("builds one all-day event per shift keyed by the period id, plus one per gap", () => {
		const gaps = buildOnCallGaps([rotationPeriod, assignedPeriod])

		expect(events.map(event => event.id)).toEqual(["period-1", "period-2", ...gaps.map(gap => gap.id)])
		expect(events.every(event => event.allDay)).toBe(true)
	})

	it("ends each contiguous midnight handoff on the day before the next handoff", () => {
		const nextHandoff = new Date(rotationPeriod.ends_at)
		const expectedEnd = allDayBounds(new Date(rotationPeriod.starts_at), nextHandoff).end

		expect(events[0].end).toEqual(expectedEnd)
		expect(events[0].start).toEqual(allDayBounds(new Date(rotationPeriod.starts_at), nextHandoff).start)
	})

	it("names the employee and marks assigned shifts in the title", () => {
		expect(events[0].title).toBe("Pok Clarke")
		expect(events[1].title).toBe("Ashley Schoen (Assigned)")
	})

	it("colors each shift with its employee's calendar color", () => {
		expect(events[0].color).toBe("#73a0f4")
		expect(events[1].color).toBe("#f7ab33")
	})

	it("falls back to a neutral color when the employee has no calendar color", () => {
		const [event] = buildOnCallCalendarEvents([{ ...rotationPeriod, employee_color: undefined }], options)

		expect(event.color).toBeTruthy()
		expect(event.color).not.toBe("#73a0f4")
	})

	it("draws the uncovered time between two shifts as an Unassigned event spanning exactly the gap", () => {
		const gapEvent = events.find(event => event.title === "Unassigned")
		const gap = buildOnCallGaps([rotationPeriod, assignedPeriod])[0]
		const bounds = allDayBounds(gap.startsAt, gap.endsAt)

		expect(gapEvent?.start).toEqual(bounds.start)
		expect(gapEvent?.end).toEqual(bounds.end)
	})

	it("does not stack abutting mid-day periods on the same calendar day", () => {
		const first: Schema.OnCallPeriod = {
			...rotationPeriod,
			id: "cut-1",
			starts_at: "2026-11-30T08:00:00.000Z",
			ends_at: "2026-12-05T07:45:55.000Z",
		}
		const second: Schema.OnCallPeriod = {
			...rotationPeriod,
			id: "cut-2",
			employee_id: "employee-2",
			employee_name: "Ashley Schoen",
			starts_at: "2026-12-05T07:45:55.000Z",
			ends_at: "2026-12-07T08:00:00.000Z",
		}
		const [firstEvent, secondEvent] = buildOnCallCalendarEvents([first, second], options)
		const firstDays = new Set(paintedDays(firstEvent.start, firstEvent.end))
		const secondDays = paintedDays(secondEvent.start, secondEvent.end)

		expect(secondDays.some(day => firstDays.has(day))).toBe(false)
	})
})

describe("buildOnCallGaps", () => {
	it("returns no gaps for contiguous shifts", () => {
		const contiguous = { ...assignedPeriod, starts_at: rotationPeriod.ends_at }

		expect(buildOnCallGaps([rotationPeriod, contiguous])).toEqual([])
	})

	it("finds gaps regardless of input order", () => {
		const gaps = buildOnCallGaps([assignedPeriod, rotationPeriod])

		expect(gaps).toHaveLength(1)
		expect(gaps[0].startsAt).toEqual(new Date(rotationPeriod.ends_at))
		expect(gaps[0].endsAt).toEqual(new Date(assignedPeriod.starts_at))
	})
})
