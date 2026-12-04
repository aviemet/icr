import { describe, expect, it } from "vitest"

import { buildOnCallCalendarEvents } from "@/domains/Settings/OnCall/buildOnCallCalendarEvents"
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

describe("buildOnCallCalendarEvents", () => {
	const events = buildOnCallCalendarEvents([rotationPeriod, assignedPeriod], options)

	it("builds one all-day event per shift keyed by the period id, plus one per gap", () => {
		const gaps = buildOnCallGaps([rotationPeriod, assignedPeriod])

		expect(events.map(event => event.id)).toEqual(["period-1", "period-2", ...gaps.map(gap => gap.id)])
		expect(events.every(event => event.allDay)).toBe(true)
	})

	it("ends each event before the next handoff so it does not paint the handoff day", () => {
		const nextHandoff = new Date(rotationPeriod.ends_at)

		expect(events[0].end.getTime()).toBeLessThan(nextHandoff.getTime())
		expect(nextHandoff.getTime() - events[0].end.getTime()).toBeLessThan(1000)
		expect(events[0].start).toEqual(new Date(rotationPeriod.starts_at))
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

		expect(gapEvent?.start).toEqual(new Date(rotationPeriod.ends_at))
		expect((gapEvent?.end.getTime() ?? 0) + 1).toBe(new Date(assignedPeriod.starts_at).getTime())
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
