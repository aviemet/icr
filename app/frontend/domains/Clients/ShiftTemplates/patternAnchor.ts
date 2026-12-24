import dayjs from "dayjs"

import { type FirstDayOfWeek } from "@/lib/firstDayOfWeek"

export const PATTERN_ANCHOR_MONDAY = dayjs("2024-01-01").startOf("day").toDate()

const CLOCK_TIME_PATTERN = /^(\d{1,2}):(\d{2})(?::\d{2}(?:\.\d+)?)?$/

export function clockParts(time: Date | string | undefined): { hour: number, minute: number } {
	if(typeof time === "string") {
		const match = CLOCK_TIME_PATTERN.exec(time.trim())
		if(match) {
			return {
				hour: Number(match[1]),
				minute: Number(match[2]),
			}
		}
	}

	const parsed = dayjs(time)
	return {
		hour: parsed.hour(),
		minute: parsed.minute(),
	}
}

export function patternWeekStart(firstDayOfWeek: FirstDayOfWeek = 0): Date {
	const monday = dayjs(PATTERN_ANCHOR_MONDAY)
	const offset = (monday.day() - firstDayOfWeek + 7) % 7
	return monday.subtract(offset, "day").toDate()
}

export function patternDayDate(dayOfWeek: number, firstDayOfWeek: FirstDayOfWeek = 0): Date {
	const offset = (dayOfWeek - firstDayOfWeek + 7) % 7
	return dayjs(patternWeekStart(firstDayOfWeek)).add(offset, "day").toDate()
}

export function dayOfWeekFromDate(date: Date): number {
	return dayjs(date).day()
}

export function formatPatternClock(time: Date | string): string {
	const { hour, minute } = clockParts(time)
	return `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}:00`
}

export function combineDateAndTime(day: Date, time: Date | string): Date {
	const { hour, minute } = clockParts(time)
	return dayjs(day)
		.hour(hour)
		.minute(minute)
		.second(0)
		.millisecond(0)
		.toDate()
}

export function patternEventEnd(day: Date, startsAt: Date | string, endsAt: Date | string): Date {
	const start = combineDateAndTime(day, startsAt)
	const end = combineDateAndTime(day, endsAt)
	if(end.getTime() <= start.getTime()) {
		return dayjs(end).add(1, "day").toDate()
	}

	return end
}

export function patternShiftWindow(date: Date): { day_of_week: number, starts_at: string, ends_at: string } {
	const start = dayjs(date)
	return {
		day_of_week: dayOfWeekFromDate(date),
		starts_at: formatPatternClock(start.toDate()),
		ends_at: formatPatternClock(start.add(8, "hour").toDate()),
	}
}
