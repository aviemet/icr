import clsx from "clsx"

import { EventResources, BaseCalendarEvent, useCalendarContext } from "@/components/Calendar"
import { TimeGridDisplayProperties } from "@/components/Calendar/lib/displayStrategies"
import { CalendarLocalizer } from "@/components/Calendar/lib/localizers"
import { useEventColorVars } from "@/components/Calendar/lib/useEventColorVars"
import { FormattedTitle } from "@/components/FormattedTitle"

import * as classes from "./Event.css"
import { CalendarEvent } from "../../../Event"

interface EventProps<TEventResources extends EventResources> {
	event: BaseCalendarEvent<TEventResources>
	displayProperties: TimeGridDisplayProperties
	localizer: CalendarLocalizer
	startTime: Date
	timeIncrement: number
	className?: string
	style?: React.CSSProperties
	onEventClick?: (event: BaseCalendarEvent<TEventResources>, element: HTMLElement) => void
}

export function Event<TEventResources extends EventResources>({
	event,
	displayProperties,
	className,
	style,
	onEventClick,
	startTime,
	timeIncrement,
	...props
}: EventProps<TEventResources>) {
	const { getEventTitle } = useCalendarContext()
	const { "--event-color": eventColor, "--contrasting-color": contrastingColor } = useEventColorVars(event.color, true)

	return (
		<CalendarEvent
			event={ event }
			displayProperties={ displayProperties }
			className={ clsx(classes.timeGridEvent, className, {
				[classes.allDayEvent]: event.allDay,
			}) }
			style={ {
				"--event-color": eventColor,
				"--contrasting-color": contrastingColor,
				...style,
			} as React.CSSProperties }
			onClick={ onEventClick }
			{ ...props }
		>
			<FormattedTitle text={ getEventTitle(event, displayProperties) } />
		</CalendarEvent>
	)
}
