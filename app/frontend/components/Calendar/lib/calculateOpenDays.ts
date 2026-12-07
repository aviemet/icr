import { BaseCalendarEvent, DailyTotalGroup, EventResources } from "@/components/Calendar"
import { CalendarLocalizer } from "@/components/Calendar/lib/localizers"

export function calculateOpenDays<TEventResources extends EventResources = EventResources>(
	events: BaseCalendarEvent<TEventResources>[],
	localizer: CalendarLocalizer
): Set<string> {
	const openDays = new Set<string>()

	events.forEach(event => {
		if(!event.open) return
		if(event.end <= event.start) return

		let currentDate = localizer.startOf(event.start, "day")
		const lastDate = localizer.startOf(new Date(event.end.getTime() - 1), "day")

		while(currentDate <= lastDate) {
			openDays.add(currentDate.toISOString())
			currentDate = localizer.add(currentDate, 1, "day")
		}
	})

	return openDays
}

export function calculateOpenDaysByGroup<TEventResources extends EventResources = EventResources>(
	events: BaseCalendarEvent<TEventResources>[],
	localizer: CalendarLocalizer,
	groups: DailyTotalGroup[]
): Map<string, Set<string>> {
	return new Map(groups.map(group => [
		group.id,
		calculateOpenDays(
			events.filter(event => event.dailyTotalGroupIds?.includes(group.id)),
			localizer,
		),
	]))
}
