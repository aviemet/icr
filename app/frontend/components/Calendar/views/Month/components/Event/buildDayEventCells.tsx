import clsx from "clsx"
import { type Dispatch, type ReactElement, type SetStateAction } from "react"

import { type BaseCalendarEvent, type EventResources } from "@/components/Calendar"
import { type BaseDisplayProperties, type EventDisplayDetails, type GridDisplayProperties } from "@/components/Calendar/lib/displayStrategies"
import { type CalendarLocalizer } from "@/components/Calendar/lib/localizers"
import { FormattedTitle } from "@/components/FormattedTitle"
import { type SortedArray } from "@/lib/Collections/SortedArray"

import * as classes from "./Event.css"
import { EventWrapper } from "./EventWrapper"
import { MonthEvent } from "./MonthEvent"
import { ShowMore } from "./ShowMore"

interface BuildDayEventCellsOptions<TEventResources extends EventResources> {
	dayEvents: SortedArray<EventDisplayDetails<TEventResources, GridDisplayProperties>>
	weekDayIndex: number
	maxEvents: number
	localizer: CalendarLocalizer
	setHoverId: Dispatch<SetStateAction<string>>
	getEventTitle: (event: BaseCalendarEvent<EventResources>, displayProperties: BaseDisplayProperties) => string
	startOfToday?: Date
}

export function buildDayEventCells<TEventResources extends EventResources>({
	dayEvents,
	weekDayIndex,
	maxEvents,
	localizer,
	setHoverId,
	getEventTitle,
	startOfToday,
}: BuildDayEventCellsOptions<TEventResources>) {
	const visibleEvents: ReactElement[] = []
	const overflowEvents: ReactElement[] = []
	let highestRowIndex = -1

	dayEvents.forEach(({ event, displayProperties }, dayEventsIndex) => {
		if(displayProperties.columnStart === undefined || displayProperties.columnSpan === undefined) {
			// eslint-disable-next-line no-console
			console.warn("Month grid rendering missing grid properties", event, displayProperties)
			return
		}

		const eventKey = `${event.id}-${displayProperties.displayStart.toISOString()}-${dayEventsIndex}`
		const isPast = Boolean(startOfToday && !localizer.isAfter(displayProperties.displayEnd, startOfToday))
		const eventComponent = (
			<EventWrapper
				key={ eventKey }
				displayProperties={ displayProperties }
				event={ event }
				setHoverId={ setHoverId }
			>
				<MonthEvent
					key={ eventKey }
					event={ event }
					displayProperties={ displayProperties }
					localizer={ localizer }
					className={ clsx(displayProperties.className, {
						[classes.pastEvent]: isPast,
					}) }
				>
					<FormattedTitle text={ getEventTitle(event, displayProperties) } />
				</MonthEvent>
			</EventWrapper>
		)

		if(dayEventsIndex < maxEvents) {
			visibleEvents.push(eventComponent)
		} else {
			overflowEvents.push(eventComponent)
		}

		highestRowIndex = Math.max(highestRowIndex, dayEventsIndex)
	})

	if(overflowEvents.length > 0) {
		visibleEvents.push(
			<ShowMore column={ weekDayIndex + 1 }>
				{ overflowEvents }
			</ShowMore>
		)
	}

	return { cells: visibleEvents, highestRowIndex }
}
