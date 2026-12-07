import { EventResources, BaseCalendarEvent } from "@/components/Calendar"
import {
	BaseDisplayStrategy,
} from "@/components/Calendar/lib/displayStrategies/BaseDisplayStrategy"
import {
	EventDisplayDetails,
	TimeGridDisplayProperties,
} from "@/components/Calendar/lib/displayStrategies/DisplayProperties"

/**
 * Day Overlap Strategy:
 * - Assumes events are already filtered for the correct day OR resource column.
 * - Calculates row based on time slots using `timeIncrement` and `startTime` from config.
 * - Assigns column 1 / span 1 by default (grouping handles the column distinction).
 */
export class DayOverlapStrategy<TEventResources extends EventResources>
	extends BaseDisplayStrategy<TEventResources, TimeGridDisplayProperties> {

	processEvent(event: BaseCalendarEvent<EventResources>): EventDisplayDetails<TEventResources, TimeGridDisplayProperties>[] {
		const { columnHeadings } = this.config
		if(!columnHeadings || columnHeadings.length === 0) {
			// eslint-disable-next-line no-console
			console.error("DayOverlapStrategy requires columnHeadings in config.")
			return []
		}

		// Handle all-day events differently
		if(event.allDay) {
			const displayProperties: TimeGridDisplayProperties = {
				displayStart: event.start,
				displayEnd: event.end,
				columnStart: 1,
				columnSpan: 1,
				rowStart: 1,
				rowEnd: 2,
				className: "filled",
			}

			return [{
				event,
				displayProperties,
				compare: this.compare,
			}]
		}

		return this.processTimedEvent(event, columnHeadings, this.compare)
	}

	/**
	 * Compares two event details for sorting.
	 * Day overlap strategy: sort by start time first, then duration.
	 */
	compare(a: EventDisplayDetails<TEventResources, TimeGridDisplayProperties>, b: EventDisplayDetails<TEventResources, TimeGridDisplayProperties>): number {
		// All-day events should always be at the top
		if(a.event.allDay && !b.event.allDay) return -1
		if(!a.event.allDay && b.event.allDay) return 1
		if(a.event.allDay && b.event.allDay) {
			return a.displayProperties.displayStart.valueOf() - b.displayProperties.displayStart.valueOf()
		}

		// Regular events sorted by start time first
		const startDiff = a.displayProperties.displayStart.valueOf() - b.displayProperties.displayStart.valueOf()
		if(startDiff !== 0) return startDiff

		// If start times are equal, longer duration first
		const durationA = a.displayProperties.displayEnd.valueOf() - a.displayProperties.displayStart.valueOf()
		const durationB = b.displayProperties.displayEnd.valueOf() - b.displayProperties.displayStart.valueOf()
		return durationB - durationA
	}
}
