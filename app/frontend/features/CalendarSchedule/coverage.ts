import dayjs from "dayjs"
import timezone from "dayjs/plugin/timezone"
import utc from "dayjs/plugin/utc"

import { vars } from "@/lib"
import { ensureDate } from "@/lib/dates"

dayjs.extend(utc)
dayjs.extend(timezone)

export const MAX_CONSECUTIVE_OPEN_DAYS = 1

export const OPEN_SHIFT_COLOR = vars.colors.red[6]

export const CATEGORY_EVENT_COLOR = vars.colors.grape[6]

export interface CoverageSource {
	all_day: boolean
	shift?: { service_type?: { counts_toward_coverage: boolean } } | null
	category?: { counts_toward_coverage: boolean } | null
}

export interface CoverageInterval {
	start: Date
	end: Date
}

export interface CoverageWindow {
	rangeStart: Date
	rangeEnd: Date
	now: Date
	timezone: string
	requires24HourCoverage: boolean
	scheduledThrough: Date | undefined
}

interface TimeSpan {
	start: number
	end: number
}

interface DaySegment extends TimeSpan {
	fullDay: boolean
}

export function coverageWindowFor(
	range: { start: Date, end: Date },
	coverage: Pick<Schema.ClientsCoverage, "requires_24_hour_coverage" | "coverage_scheduled_through">,
	userTimezone: string,
): CoverageWindow {
	return {
		rangeStart: range.start,
		rangeEnd: range.end,
		now: new Date(),
		timezone: userTimezone,
		requires24HourCoverage: coverage.requires_24_hour_coverage,
		scheduledThrough: coverage.coverage_scheduled_through ? ensureDate(coverage.coverage_scheduled_through) : undefined,
	}
}

export function isCoverageEvent(event: CoverageSource): boolean {
	if(event.all_day) return false
	if(event.shift) return event.shift.service_type?.counts_toward_coverage === true
	return event.category?.counts_toward_coverage === true
}

export function deriveCoverageGaps(coverage: CoverageInterval[], coverageWindow: CoverageWindow): CoverageInterval[] {
	if(!coverageWindow.requires24HourCoverage || !coverageWindow.scheduledThrough) return []

	const windowStart = Math.max(coverageWindow.rangeStart.getTime(), startOfDay(coverageWindow.now.getTime(), coverageWindow.timezone))
	const windowEnd = Math.min(coverageWindow.rangeEnd.getTime(), coverageWindow.scheduledThrough.getTime())
	if(windowEnd <= windowStart) return []

	const covered = mergedSpans(coverage, windowStart, windowEnd)
	const segments = complement(covered, windowStart, windowEnd)
		.flatMap(gap => daySegments(gap, coverageWindow.timezone))

	return dropLongOpenRuns(segments).map(segment => ({
		start: new Date(segment.start),
		end: new Date(segment.end),
	}))
}

function localDate(time: number, zone: string): string {
	return dayjs(time).tz(zone).format("YYYY-MM-DD")
}

function midnight(date: string, zone: string): number {
	return dayjs.tz(date, zone).valueOf()
}

function startOfDay(time: number, zone: string): number {
	return midnight(localDate(time, zone), zone)
}

function startOfNextDay(time: number, zone: string): number {
	return midnight(dayjs.utc(localDate(time, zone)).add(1, "day").format("YYYY-MM-DD"), zone)
}

function mergedSpans(intervals: CoverageInterval[], windowStart: number, windowEnd: number): TimeSpan[] {
	const clipped = intervals
		.map(interval => ({
			start: Math.max(interval.start.getTime(), windowStart),
			end: Math.min(interval.end.getTime(), windowEnd),
		}))
		.filter(span => span.end > span.start)
		.sort((first, second) => first.start - second.start)

	return clipped.reduce<TimeSpan[]>((merged, span) => {
		const last = merged.at(-1)
		if(last && span.start <= last.end) {
			last.end = Math.max(last.end, span.end)
		} else {
			merged.push({ ...span })
		}
		return merged
	}, [])
}

function complement(spans: TimeSpan[], windowStart: number, windowEnd: number): TimeSpan[] {
	const gaps: TimeSpan[] = []
	let cursor = windowStart

	for(const span of spans) {
		if(span.start > cursor) gaps.push({ start: cursor, end: span.start })
		cursor = Math.max(cursor, span.end)
	}
	if(windowEnd > cursor) gaps.push({ start: cursor, end: windowEnd })

	return gaps
}

function daySegments(gap: TimeSpan, zone: string): DaySegment[] {
	const segments: DaySegment[] = []
	let cursor = gap.start

	while(cursor < gap.end) {
		const dayStart = startOfDay(cursor, zone)
		const nextDayStart = startOfNextDay(cursor, zone)
		const segmentEnd = Math.min(nextDayStart, gap.end)
		segments.push({
			start: cursor,
			end: segmentEnd,
			fullDay: cursor === dayStart && segmentEnd === nextDayStart,
		})
		cursor = segmentEnd
	}

	return segments
}

function dropLongOpenRuns(segments: DaySegment[]): DaySegment[] {
	const runs = segments.reduce<DaySegment[][]>((grouped, segment) => {
		const run = grouped.at(-1)
		const previous = run?.at(-1)
		if(run && previous && previous.fullDay && segment.fullDay && previous.end === segment.start) {
			run.push(segment)
		} else {
			grouped.push([segment])
		}
		return grouped
	}, [])

	return runs.flatMap(run => {
		if(!run[0].fullDay) return run
		if(run.length > MAX_CONSECUTIVE_OPEN_DAYS) return []
		return run
	})
}
