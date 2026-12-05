import { BaseCalendarEvent, EventResources } from "@/components/Calendar"
import { CalendarLocalizer } from "@/components/Calendar/lib/localizers"

export function calculateDailyHours<TEventResources extends EventResources = EventResources>(
	events: BaseCalendarEvent<TEventResources>[],
	localizer: CalendarLocalizer
): Map<string, number> {
	const dailyTotals = new Map<string, number>()

	events.forEach(event => {
		if(event.allDay) return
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

			const currentTotal = dailyTotals.get(dayKey) || 0
			dailyTotals.set(dayKey, currentTotal + localizer.duration(periodStart, periodEnd))

			currentDate = localizer.add(currentDate, 1, "day")
		}
	})

	return dailyTotals
}
