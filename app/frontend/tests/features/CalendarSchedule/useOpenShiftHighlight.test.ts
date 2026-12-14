import { renderHook } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { type BaseCalendarEvent } from "@/components/Calendar"
import { useOpenShiftHighlight } from "@/features/CalendarSchedule"

const events: BaseCalendarEvent[] = [
	{ id: "1", title: "Shift", start: new Date(), end: new Date() },
	{ id: "2", title: "Meeting", start: new Date(), end: new Date() },
]

describe("useOpenShiftHighlight", () => {
	it("dims every event while highlighting is on", () => {
		const { result } = renderHook(() => useOpenShiftHighlight(events, true))

		expect(result.current.map(event => event.dimmed)).toEqual([true, true])
	})

	it("leaves events untouched while highlighting is off", () => {
		const { result } = renderHook(() => useOpenShiftHighlight(events, false))

		expect(result.current).toBe(events)
	})
})
