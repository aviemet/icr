import { type RefObject, useEffect, useRef } from "react"

import { type BaseCalendarEvent, type CalendarClickTarget } from "@/components/Calendar"

interface UseCalendarFocusEventOptions {
	focusEventId?: string
	events: BaseCalendarEvent[]
	containerRef: RefObject<HTMLDivElement | null>
	onFocusOpen: (target: CalendarClickTarget) => void
	onFocusEventHandled?: () => void
}

export function useCalendarFocusEvent({
	focusEventId,
	events,
	containerRef,
	onFocusOpen,
	onFocusEventHandled,
}: UseCalendarFocusEventOptions) {
	const openedFocusIdRef = useRef<string | null>(null)

	useEffect(() => {
		if(!focusEventId || openedFocusIdRef.current === focusEventId) return

		const matchedEvent = events.find((event) => String(event.id) === focusEventId)
		if(!matchedEvent) return

		const escapedId = typeof CSS !== "undefined" && typeof CSS.escape === "function"
			? CSS.escape(focusEventId)
			: focusEventId.replace(/["\\]/g, "\\$&")
		const element = containerRef.current?.querySelector<HTMLElement>(`[data-event-id="${escapedId}"]`)
		if(!element) return

		openedFocusIdRef.current = focusEventId
		element.scrollIntoView?.({ block: "center" })
		onFocusOpen({ type: "event", event: matchedEvent, element })
		onFocusEventHandled?.()
	}, [focusEventId, events, containerRef, onFocusOpen, onFocusEventHandled])
}
