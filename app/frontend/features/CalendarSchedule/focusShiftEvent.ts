import { type BaseCalendarEvent, type EventResources } from "@/components/Calendar"

function shiftIdFromResources(resources: EventResources | undefined): string | undefined {
	if(!resources || !("shift" in resources)) return undefined
	const shift = resources.shift
	if(typeof shift !== "object" || shift === null || !("id" in shift)) return undefined
	return typeof shift.id === "string" ? shift.id : undefined
}

export function findEventIdForShift<TResources extends EventResources>(
	events: BaseCalendarEvent<TResources>[],
	shiftId: string | undefined,
): string | undefined {
	if(!shiftId) return undefined

	const match = events.find((event) => shiftIdFromResources(event.resources) === shiftId)
	return match?.id !== undefined ? String(match.id) : undefined
}

export function stripShiftIdParam(): void {
	if(typeof window === "undefined") return

	const url = new URL(window.location.href)
	if(!url.searchParams.has("shift_id")) return

	url.searchParams.delete("shift_id")
	const nextUrl = `${url.pathname}${url.search}${url.hash}`
	window.history.replaceState(window.history.state, "", nextUrl)
}
