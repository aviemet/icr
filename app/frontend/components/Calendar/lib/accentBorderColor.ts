import { vars } from "@/lib/theme"

import { type BaseCalendarEvent } from ".."

export const accentBorderColor = (event: Pick<BaseCalendarEvent, "open" | "borderColor">): string | undefined => {
	if(event.borderColor) return event.borderColor
	return event.open === true ? vars.colors.teal[6] : undefined
}
