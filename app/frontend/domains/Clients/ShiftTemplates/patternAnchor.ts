import dayjs from "dayjs"

export const PATTERN_ANCHOR_MONDAY = dayjs("2024-01-01").startOf("day").toDate()

export function patternDayDate(dayOfWeek: number): Date {
	return dayjs(PATTERN_ANCHOR_MONDAY).add(dayOfWeek, "day").toDate()
}

export function dayOfWeekFromDate(date: Date): number {
	const sundayIndexed = dayjs(date).day()
	return sundayIndexed === 0 ? 6 : sundayIndexed - 1
}

export function combineDateAndTime(day: Date, time: Date | string): Date {
	const timeValue = dayjs(time)
	return dayjs(day)
		.hour(timeValue.hour())
		.minute(timeValue.minute())
		.second(0)
		.millisecond(0)
		.toDate()
}
