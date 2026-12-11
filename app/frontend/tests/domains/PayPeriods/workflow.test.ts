import { describe, expect, it } from "vitest"

import {
	periodLifecycleLabel,
	periodNextActionKey,
} from "@/domains/PayPeriods/workflow"

describe("periodLifecycleLabel", () => {
	const translate = (key: string) => key

	it("maps each lifecycle status to its locale key", () => {
		expect(periodLifecycleLabel("open", translate)).toBe("views.pay_periods.index.lifecycle.collecting")
		expect(periodLifecycleLabel("calculated", translate)).toBe("views.pay_periods.index.lifecycle.calculated")
		expect(periodLifecycleLabel("finalized", translate)).toBe("views.pay_periods.index.lifecycle.closed")
	})

	it("falls back to collecting for unknown statuses", () => {
		expect(periodLifecycleLabel("unknown", translate)).toBe("views.pay_periods.index.lifecycle.collecting")
	})
})

describe("periodNextActionKey", () => {
	it("returns director collecting and invalidated keys", () => {
		expect(periodNextActionKey("open", "director")).toBe(
			"views.pay_periods.show.next_action.director_collecting",
		)
		expect(periodNextActionKey("open", "director", true)).toBe(
			"views.pay_periods.show.next_action.director_invalidated",
		)
	})

	it("returns facilitator and closed keys", () => {
		expect(periodNextActionKey("calculated", "facilitator")).toBe(
			"views.pay_periods.show.next_action.facilitator_calculated",
		)
		expect(periodNextActionKey("finalized", "director")).toBe(
			"views.pay_periods.show.next_action.director_closed",
		)
	})
})
