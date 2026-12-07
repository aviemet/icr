import { describe, expect, it } from "vitest"

import { initialShiftClientIds } from "@/domains/Clients/schedule/EventForm/shiftClientParticipants"

describe("initialShiftClientIds", () => {
	const memberIds = ["ada-id", "ben-id"]

	it("selects every member when none are requested", () => {
		expect(initialShiftClientIds(memberIds, undefined)).toEqual(memberIds)
	})

	it("selects only the requested member for a single-client view", () => {
		expect(initialShiftClientIds(memberIds, ["ben-id"])).toEqual(["ben-id"])
	})

	it("ignores requested ids outside the household and falls back to every member", () => {
		expect(initialShiftClientIds(memberIds, ["stranger-id"])).toEqual(memberIds)
	})
})
