import { type BaseCalendarEvent } from ".."
import { barLeft, barRight } from "../components/Event/Event.css"

export const eventBarClasses = (
	event: Pick<BaseCalendarEvent, "barLeftColor" | "barRightColor">
): Record<string, boolean> => ({
	[barLeft]: Boolean(event.barLeftColor),
	[barRight]: Boolean(event.barRightColor),
})
