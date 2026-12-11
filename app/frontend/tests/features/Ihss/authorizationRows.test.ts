import { describe, expect, it } from "vitest"

import {
	authorizationRowsFromUsage,
	clientNamesFromShifts,
	rowFromBudget,
} from "@/features/Ihss/authorizationRows"
import { type IhssMonthUsage } from "@/features/Ihss/monthUsage"

describe("clientNamesFromShifts", () => {
	it("maps each client id to the first non-empty client name", () => {
		expect(clientNamesFromShifts([
			{ client_id: "c1", client_name: "Mike Hill" },
			{ client_id: "c2", client_name: "Ada West" },
			{ client_id: "c1", client_name: "Mike Hill" },
			{ client_id: null, client_name: "Nobody" },
			{ client_id: "c3", client_name: "  " },
		])).toEqual({
			c1: "Mike Hill",
			c2: "Ada West",
		})
	})
})

describe("authorizationRowsFromUsage", () => {
	const monthUsage: IhssMonthUsage = {
		c1: {
			"2026-12": { authorized: 80, used: 10, remaining: 70 },
		},
		c2: {
			"2026-12": { authorized: 40, used: 45, remaining: 0, unmet: 5 },
		},
	}

	it("builds one named row per client with matching month usage", () => {
		expect(authorizationRowsFromUsage(monthUsage, {
			c1: "Mike Hill",
			c2: "Ada West",
		})).toEqual([
			{
				clientId: "c1",
				clientName: "Mike Hill",
				authorized: 80,
				used: 10,
				remaining: 70,
				periodUsed: undefined,
				unmet: undefined,
			},
			{
				clientId: "c2",
				clientName: "Ada West",
				authorized: 40,
				used: 45,
				remaining: 0,
				periodUsed: undefined,
				unmet: 5,
			},
		])
	})

	it("uses a dash when a name is missing instead of the client id", () => {
		expect(authorizationRowsFromUsage(monthUsage, {}, {
			clientIds: ["c1", "c2"],
			periodUsedByClient: { c1: 6 },
		})).toEqual([
			rowFromBudget("c1", "-", monthUsage.c1["2026-12"], 6),
			rowFromBudget("c2", "-", monthUsage.c2["2026-12"]),
		])
	})

	it("resolves household sibling clients from a names map keyed like month usage", () => {
		expect(authorizationRowsFromUsage(monthUsage, {
			c1: "Huong Mitchell",
			c2: "Jayson Ritchie",
		}).map(row => row.clientName)).toEqual([
			"Huong Mitchell",
			"Jayson Ritchie",
		])
	})
})
