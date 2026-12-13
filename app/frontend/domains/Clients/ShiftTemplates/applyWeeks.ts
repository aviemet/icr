import dayjs from "dayjs"

import { ensureDate } from "@/lib/dates"
import { type FirstDayOfWeek } from "@/lib/firstDayOfWeek"
import { datetime } from "@/lib/formatters"

export type OccupancyShift = {
	id?: string
	employee_id?: string
	service_type_id?: string
}

export type OccupancyEvent = {
	starts_at: Date | string
	ends_at: Date | string
	shift?: OccupancyShift | object | null
	clients?: Array<{ id: string }>
}

export type OccupancyTemplateEntry = {
	day_of_week?: number
	starts_at?: Date | string
	ends_at?: Date | string
	employee_id: string
	service_type_id: string
	client_ids?: string[]
}

export function templateWeekStart(date: Date, firstDayOfWeek: FirstDayOfWeek = 0): Date {
	const day = dayjs(date).startOf("day")
	const offset = (day.day() - firstDayOfWeek + 7) % 7
	return day.subtract(offset, "day").toDate()
}

export function templateWeekDays(weekStart: Date, firstDayOfWeek: FirstDayOfWeek = 0): Date[] {
	const start = dayjs(templateWeekStart(weekStart, firstDayOfWeek)).startOf("day")
	return Array.from({ length: 7 }, (_value, index) => start.add(index, "day").toDate())
}

export function templateMonthWeeks(anchor: Date, firstDayOfWeek: FirstDayOfWeek = 0): Date[][] {
	const monthStart = dayjs(anchor).startOf("month")
	const monthEnd = dayjs(anchor).endOf("month")
	let cursor = dayjs(templateWeekStart(monthStart.toDate(), firstDayOfWeek))
	const weeks: Date[][] = []

	while(!cursor.isAfter(monthEnd, "day")) {
		weeks.push(templateWeekDays(cursor.toDate(), firstDayOfWeek))
		cursor = cursor.add(7, "day")
	}

	return weeks
}

export function weekStartKey(weekStart: Date, firstDayOfWeek: FirstDayOfWeek = 0): string {
	return datetime.dateUrl(templateWeekStart(weekStart, firstDayOfWeek))
}

export function occupancyRange(weeks: Date[][]): { start: Date, end: Date } | null {
	const firstWeek = weeks[0]
	const lastWeek = weeks[weeks.length - 1]
	if(!firstWeek || !lastWeek) return null

	return {
		start: dayjs(firstWeek[0]).subtract(1, "day").startOf("day").toDate(),
		end: dayjs(lastWeek[6]).endOf("day").toDate(),
	}
}

export function shiftOccupiesDay(event: OccupancyEvent, day: Date): boolean {
	if(!event.shift) return false

	const dayStart = dayjs(day).startOf("day")
	const dayEnd = dayStart.add(1, "day")
	const start = dayjs(ensureDate(event.starts_at))
	const end = dayjs(ensureDate(event.ends_at))

	return start.isBefore(dayEnd) && end.isAfter(dayStart)
}

export function occupiedDayKeys(events: OccupancyEvent[], days: Date[]): Set<string> {
	const occupied = new Set<string>()

	days.forEach((day) => {
		if(events.some(event => shiftOccupiesDay(event, day))) {
			occupied.add(datetime.dateUrl(day))
		}
	})

	return occupied
}

export function weekHasShifts(week: Date[], occupiedDays: Set<string>): boolean {
	return week.some(day => occupiedDays.has(datetime.dateUrl(day)))
}

function clockParts(value: Date | string | undefined): { hour: number, minute: number } {
	if(typeof value === "string") {
		const match = /^(\d{1,2}):(\d{2})/.exec(value.trim())
		if(match) return { hour: Number(match[1]), minute: Number(match[2]) }
	}

	const parsed = dayjs(value)
	return { hour: parsed.hour(), minute: parsed.minute() }
}

function overnightEntry(entry: OccupancyTemplateEntry): boolean {
	const start = clockParts(entry.starts_at)
	const end = clockParts(entry.ends_at)
	return (end.hour * 60 + end.minute) <= (start.hour * 60 + start.minute)
}

function eventClientIds(event: OccupancyEvent): string[] {
	return (event.clients ?? []).map(client => client.id).sort()
}

function entryClientIds(entry: OccupancyTemplateEntry): string[] {
	return [...(entry.client_ids ?? [])].sort()
}

function shiftRecord(event: OccupancyEvent): OccupancyShift | undefined {
	if(!event.shift || typeof event.shift !== "object") return undefined
	return event.shift
}

export function incomingWrapTail(
	event: OccupancyEvent,
	weekStart: Date,
	entries: readonly OccupancyTemplateEntry[],
): boolean {
	const shift = shiftRecord(event)
	if(!shift) return false

	const weekStartAt = dayjs(weekStart).startOf("day")
	const start = dayjs(ensureDate(event.starts_at))
	const end = dayjs(ensureDate(event.ends_at))
	if(!start.isBefore(weekStartAt) || !end.isAfter(weekStartAt)) return false

	const previousDay = weekStartAt.subtract(1, "day")
	const wrapEntry = entries.find(entry => entry.day_of_week === previousDay.day() && overnightEntry(entry))
	if(!wrapEntry) return false

	const wrapStart = previousDay
		.hour(clockParts(wrapEntry.starts_at).hour)
		.minute(clockParts(wrapEntry.starts_at).minute)
		.second(0)
		.millisecond(0)
	const wrapEnd = weekStartAt
		.hour(clockParts(wrapEntry.ends_at).hour)
		.minute(clockParts(wrapEntry.ends_at).minute)
		.second(0)
		.millisecond(0)

	if(!start.isSame(wrapStart) || !end.isSame(wrapEnd)) return false
	if(shift.employee_id && shift.employee_id !== wrapEntry.employee_id) return false
	if(shift.service_type_id && shift.service_type_id !== wrapEntry.service_type_id) return false

	const eventIds = eventClientIds(event)
	const entryIds = entryClientIds(wrapEntry)
	if(eventIds.length > 0 && entryIds.length > 0 && eventIds.join(",") !== entryIds.join(",")) return false

	return wrapEnd.isAfter(weekStartAt)
}

export function weekBlocked(
	week: Date[],
	events: OccupancyEvent[],
	entries: readonly OccupancyTemplateEntry[],
	firstDayOfWeek: FirstDayOfWeek = 0,
): boolean {
	const weekStart = templateWeekStart(week[0] ?? new Date(), firstDayOfWeek)
	const blocking = events.filter(event => (
		week.some(day => shiftOccupiesDay(event, day)) && !incomingWrapTail(event, weekStart, entries)
	))
	return blocking.length > 0
}
