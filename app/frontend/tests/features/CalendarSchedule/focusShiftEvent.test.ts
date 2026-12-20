import { describe, expect, it, vi } from "vitest"

import { type BaseCalendarEvent } from "@/components/Calendar"
import { findEventIdForShift, stripShiftIdParam } from "@/features/CalendarSchedule"

describe("focusShiftEvent", () => {
	it("resolves the calendar event id matching a shift id", () => {
		const events: BaseCalendarEvent[] = [
			{
				id: "event-a",
				title: "Shift A",
				start: new Date("2026-11-21T09:00:00Z"),
				end: new Date("2026-11-21T17:00:00Z"),
				resources: { shift: { id: "shift-1" } },
			},
			{
				id: "event-b",
				title: "Other",
				start: new Date("2026-11-22T09:00:00Z"),
				end: new Date("2026-11-22T17:00:00Z"),
			},
		]

		expect(findEventIdForShift(events, "shift-1")).toBe("event-a")
		expect(findEventIdForShift(events, "missing")).toBeUndefined()
		expect(findEventIdForShift(events, undefined)).toBeUndefined()
	})

	it("strips shift_id from the URL while preserving other query params", () => {
		const replaceState = vi.spyOn(window.history, "replaceState")
		window.history.replaceState({}, "", "/clients/ada/schedule?date=2026-11-21&shift_id=shift-1")
		replaceState.mockClear()

		stripShiftIdParam()

		expect(replaceState).toHaveBeenCalledWith(window.history.state, "", "/clients/ada/schedule?date=2026-11-21")
		replaceState.mockRestore()
	})
})
