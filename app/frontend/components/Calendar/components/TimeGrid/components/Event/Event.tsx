import clsx from "clsx"

import { EventResources, BaseCalendarEvent, useCalendarContext } from "@/components/Calendar"
import { accentBorderColor } from "@/components/Calendar/lib/accentBorderColor"
import { TimeGridDisplayProperties } from "@/components/Calendar/lib/displayStrategies"
import { CalendarLocalizer } from "@/components/Calendar/lib/localizers"
import { FormattedTitle } from "@/components/FormattedTitle"
import { useStore } from "@/lib/store"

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
	const { getContrastingColor } = useStore()
	const { getEventTitle } = useCalendarContext()
	const eventColor = event.color || "var(--mantine-primary-color-filled)"
	const contrastingColor = getContrastingColor(eventColor)
	const accentBorder = accentBorderColor(event)

	return (
		<CalendarEvent
			event={ event }
			displayProperties={ displayProperties }
			className={ clsx(classes.timeGridEvent, className, {
				[classes.allDayEvent]: event.allDay,
				[classes.accentBorder]: accentBorder !== undefined,
			}) }
			style={ {
				"--event-color": eventColor,
				"--contrasting-color": contrastingColor,
				...(accentBorder === undefined ? {} : { "--event-border-color": accentBorder }),
				...style,
			} as React.CSSProperties }
			onClick={ onEventClick }
			{ ...props }
		>
			<FormattedTitle text={ getEventTitle(event, displayProperties) } />
		</CalendarEvent>
	)
}
