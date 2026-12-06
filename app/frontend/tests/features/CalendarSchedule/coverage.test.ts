import { describe, expect, it } from "vitest"

import { deriveCoverageGaps, isCoverageEvent } from "@/features/CalendarSchedule"

import fixtures from "../../fixtures/coverageGaps.json"

const toDate = (value: string) => new Date(value)

describe("deriveCoverageGaps shared fixtures", () => {
	it.each(fixtures)("$name", (fixture) => {
		const coverage = fixture.rows
			.filter(row => isCoverageEvent(row))
			.map(row => ({ start: toDate(row.starts_at), end: toDate(row.ends_at) }))

		const gaps = deriveCoverageGaps(coverage, {
			rangeStart: toDate(fixture.range.starts_at),
			rangeEnd: toDate(fixture.range.ends_at),
			now: toDate(fixture.now),
			timezone: fixture.timezone,
			requires24HourCoverage: fixture.client.requires_24_hour_coverage,
			scheduledThrough: fixture.client.coverage_scheduled_through ? toDate(fixture.client.coverage_scheduled_through) : undefined,
		})

		expect(gaps.map(gap => [gap.start.getTime(), gap.end.getTime()])).toEqual(
			fixture.expected.map(gap => [toDate(gap.starts_at).getTime(), toDate(gap.ends_at).getTime()]),
		)
	})
})
