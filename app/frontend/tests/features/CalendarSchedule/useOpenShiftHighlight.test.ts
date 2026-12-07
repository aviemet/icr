import { act, renderHook } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { type BaseCalendarEvent } from "@/components/Calendar"
import { useOpenShiftHighlight } from "@/features/CalendarSchedule"

const events: BaseCalendarEvent[] = [
	{ id: "1", title: "Shift", start: new Date(), end: new Date() },
	{ id: "2", title: "Meeting", start: new Date(), end: new Date() },
]

describe("useOpenShiftHighlight", () => {
	it("dims every event while the label is hovered and open shifts are shown", () => {
		const { result } = renderHook(() => useOpenShiftHighlight(events, true))

		expect(result.current.highlightedEvents.some(event => event.dimmed)).toBe(false)

		act(() => result.current.setLabelHovered(true))
		expect(result.current.highlightedEvents.map(event => event.dimmed)).toEqual([true, true])

		act(() => result.current.setLabelHovered(false))
		expect(result.current.highlightedEvents).toBe(events)
	})

	it("leaves events untouched while open shifts are hidden", () => {
		const { result } = renderHook(() => useOpenShiftHighlight(events, false))

		act(() => result.current.setLabelHovered(true))
		expect(result.current.highlightedEvents).toBe(events)
	})
})
