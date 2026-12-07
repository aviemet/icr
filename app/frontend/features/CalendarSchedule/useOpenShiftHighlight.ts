import { useMemo, useState } from "react"

import { type BaseCalendarEvent, type EventResources } from "@/components/Calendar"

export function useOpenShiftHighlight<TResources extends EventResources>(
	events: BaseCalendarEvent<TResources>[],
	showOpenShifts: boolean,
) {
	const [labelHovered, setLabelHovered] = useState(false)
	const isHighlighting = showOpenShifts && labelHovered

	const highlightedEvents = useMemo((): BaseCalendarEvent<TResources>[] => {
		if(!isHighlighting) return events
		return events.map(event => ({ ...event, dimmed: true }))
	}, [events, isHighlighting])

	return { highlightedEvents, setLabelHovered }
}
