import { useMemo } from "react"

import { type BaseCalendarEvent, type EventResources } from "@/components/Calendar"

export function useOpenShiftHighlight<TResources extends EventResources>(
	events: BaseCalendarEvent<TResources>[],
	highlightOpenShifts: boolean,
) {
	return useMemo((): BaseCalendarEvent<TResources>[] => {
		if(!highlightOpenShifts) return events
		return events.map(event => ({ ...event, dimmed: true }))
	}, [events, highlightOpenShifts])
}
