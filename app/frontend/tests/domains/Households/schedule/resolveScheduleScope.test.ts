import { describe, expect, it } from "vitest"

import {
	ALL_SCOPE_VALUE,
	isEventInScope,
	resolveScheduleScope,
	scopeValue,
} from "@/domains/Households/schedule/resolveScheduleScope"

function membership(id: string, slug: string): Schema.HouseholdsClientsPersisted {
	return { id: `membership-${id}`, client_id: id, client: { id, slug } } as Schema.HouseholdsClientsPersisted
}

const memberships = [membership("ada-id", "ada"), membership("ben-id", "ben")]

describe("resolveScheduleScope", () => {
	it("resolves a member slug to that client", () => {
		expect(resolveScheduleScope("ben", memberships)).toEqual({ kind: "client", clientId: "ben-id", slug: "ben" })
	})

	it("falls back to all for a missing, empty, or non-member slug", () => {
		expect(resolveScheduleScope(null, memberships)).toEqual({ kind: "all" })
		expect(resolveScheduleScope("", memberships)).toEqual({ kind: "all" })
		expect(resolveScheduleScope("former-member", memberships)).toEqual({ kind: "all" })
	})

	it("maps the scope to the control value and back", () => {
		expect(scopeValue({ kind: "all" })).toBe(ALL_SCOPE_VALUE)
		expect(scopeValue(resolveScheduleScope("ada", memberships))).toBe("ada")
	})
})

describe("isEventInScope", () => {
	const sharedShiftClients = [{ id: "ada-id" }, { id: "ben-id" }]

	it("keeps every event in the all scope", () => {
		expect(isEventInScope({ kind: "all" }, [])).toBe(true)
		expect(isEventInScope({ kind: "all" }, [{ id: "stranger-id" }])).toBe(true)
	})

	it("keeps a shared shift in each member's scope", () => {
		expect(isEventInScope(resolveScheduleScope("ada", memberships), sharedShiftClients)).toBe(true)
		expect(isEventInScope(resolveScheduleScope("ben", memberships), sharedShiftClients)).toBe(true)
	})

	it("drops events that do not include the scoped client", () => {
		const scope = resolveScheduleScope("ada", memberships)

		expect(isEventInScope(scope, [{ id: "ben-id" }])).toBe(false)
		expect(isEventInScope(scope, [])).toBe(false)
	})
})
