import { type BaseCalendarEvent } from ".."
import { dimmed } from "./eventDimming.css"

export const eventDimClasses = (
	event: Pick<BaseCalendarEvent, "dimmed">
): Record<string, boolean> => ({
	[dimmed]: Boolean(event.dimmed),
})
