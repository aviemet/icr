import { type BaseCalendarEvent } from ".."

export const eventBorderVars = (
	event: Pick<BaseCalendarEvent, "barLeftColor" | "barRightColor" | "borderLeftColor">
): Record<string, string> => ({
	...(event.barLeftColor ? { "--event-bar-left-color": event.barLeftColor } : {}),
	...(event.barRightColor ? { "--event-bar-right-color": event.barRightColor } : {}),
	...(event.borderLeftColor ? { "--event-border-left-color": event.borderLeftColor } : {}),
})
