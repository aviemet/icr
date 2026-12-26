import { describe, expect, it } from "vitest"

import { OfflinePunch } from "@/domains/Clock/offlineQueue"
import { activeShiftId } from "@/domains/Clock/pendingPunches"

function punch(action: OfflinePunch["action"], shiftId: string, overrides: Partial<OfflinePunch> = {}): OfflinePunch {
	return {
		id: `${action}:${shiftId}`,
		action,
		shiftId,
		timestamp: "2026-11-20T17:00:00.000Z",
		latitude: null,
		longitude: null,
		accuracyMeters: null,
		...overrides,
	}
}

describe("activeShiftId", () => {
	it("treats an unsent clock-in as active until its clock-out is queued", () => {
		expect(activeShiftId(null, [punch("clock_in", "a")])).toBe("a")
		expect(activeShiftId(null, [punch("clock_in", "a"), punch("clock_out", "a")])).toBeNull()
		expect(activeShiftId(null, [punch("clock_in", "a"), punch("clock_out", "a"), punch("clock_in", "b")])).toBe("b")
	})

	it("ignores punches the server rejected", () => {
		expect(activeShiftId(null, [punch("clock_in", "a", { rejection: "Too early" })])).toBeNull()
	})
})
