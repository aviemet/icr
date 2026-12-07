import { useMemo } from "react"

import { BaseCalendarEvent, CalendarContext, CalendarProvider } from "@/components/Calendar"
import { GridDisplayProperties } from "@/components/Calendar/lib/displayStrategies"
import { useDefaultLocalizer } from "@/components/Calendar/lib/localizers"
import { EventWrapper, MonthEvent } from "@/components/Calendar/views/Month/components/Event"
import { FormattedTitle } from "@/components/FormattedTitle"
import { usePageProps } from "@/lib/hooks"

import * as classes from "./CalendarEventPreview.css"

interface CalendarEventPreviewProps {
	event: BaseCalendarEvent
}

const noop = () => {}

export function CalendarEventPreview({ event }: CalendarEventPreviewProps) {
	const { settings } = usePageProps()
	const localizer = useDefaultLocalizer()

	const contextValue = useMemo((): CalendarContext => ({
		date: event.start,
		events: [event],
		draftEvents: [],
		upsertDraftEvent: noop,
		patchDraftEvent: noop,
		removeDraftEvent: noop,
		closePopover: noop,
		localizer,
		handleViewChange: noop,
		handleDateChange: noop,
		onClick: noop,
		resourcesById: new Map(),
		groupByResource: false,
		maxEvents: Infinity,
		prevDate: event.start,
		currentView: "month",
		getEventTitle: (previewEvent) => previewEvent.title,
	}), [event, localizer])

	const displayProperties: GridDisplayProperties = {
		displayStart: event.start,
		displayEnd: event.end,
		columnStart: 1,
		columnSpan: 1,
		className: settings.calendar_layout_style === "split" ? "split filled" : "stack indicator",
	}

	return (
		<CalendarProvider value={ contextValue }>
			<div className={ classes.previewCell }>
				<EventWrapper event={ event } displayProperties={ displayProperties } setHoverId={ noop }>
					<MonthEvent
						event={ event }
						displayProperties={ displayProperties }
						localizer={ localizer }
						className={ displayProperties.className }
					>
						<FormattedTitle text={ event.title } />
					</MonthEvent>
				</EventWrapper>
			</div>
		</CalendarProvider>
	)
}
