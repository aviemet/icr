import { BaseCalendarEvent, DailyTotalGroup, EventResources } from "@/components/Calendar"
import { CalendarLocalizer } from "@/components/Calendar/lib/localizers"

type DayInterval = { start: Date, end: Date }

export function calculateDailyHours<TEventResources extends EventResources = EventResources>(
	events: BaseCalendarEvent<TEventResources>[],
	localizer: CalendarLocalizer
): Map<string, number> {
	const intervalsByDay = new Map<string, DayInterval[]>()

	events.forEach(event => {
		if(event.allDay) return
		if(event.open) return
		if(event.countsTowardDailyTotal === false) return

		const eventEnd = event.end
		let currentDate = localizer.startOf(event.start, "day")
		const endDate = localizer.startOf(eventEnd, "day")

		while(currentDate <= endDate) {
			const dayKey = currentDate.toISOString()
			const dayStart = currentDate
			const dayEnd = localizer.endOf(currentDate, "day")

			const periodStart = event.start > dayStart ? event.start : dayStart
			const periodEnd = eventEnd < dayEnd ? eventEnd : dayEnd

			if(periodEnd > periodStart) {
				const dayIntervals = intervalsByDay.get(dayKey) ?? []
				dayIntervals.push({ start: periodStart, end: periodEnd })
				intervalsByDay.set(dayKey, dayIntervals)
			}

			currentDate = localizer.add(currentDate, 1, "day")
		}
	})

	const dailyTotals = new Map<string, number>()

	intervalsByDay.forEach((dayIntervals, dayKey) => {
		const sorted = [...dayIntervals].sort((first, second) => first.start.getTime() - second.start.getTime())
		let total = 0
		let mergedStart = sorted[0].start
		let mergedEnd = sorted[0].end

		sorted.slice(1).forEach(interval => {
			if(interval.start <= mergedEnd) {
				if(interval.end > mergedEnd) mergedEnd = interval.end
				return
			}
			total += localizer.duration(mergedStart, mergedEnd)
			mergedStart = interval.start
			mergedEnd = interval.end
		})
		total += localizer.duration(mergedStart, mergedEnd)

		dailyTotals.set(dayKey, total)
	})

	return dailyTotals
}

export function calculateDailyHoursByGroup<TEventResources extends EventResources = EventResources>(
	events: BaseCalendarEvent<TEventResources>[],
	localizer: CalendarLocalizer,
	groups: DailyTotalGroup[]
): Map<string, Map<string, number>> {
	return new Map(groups.map(group => [
		group.id,
		calculateDailyHours(
			events.filter(event => event.dailyTotalGroupIds?.includes(group.id)),
			localizer,
		),
	]))
}
