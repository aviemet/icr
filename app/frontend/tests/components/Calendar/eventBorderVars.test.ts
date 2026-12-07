import { describe, expect, it } from "vitest"

import { eventBorderVars } from "@/components/Calendar/lib/eventBorderVars"

describe("eventBorderVars", () => {
	it("emits a variable per configured adornment", () => {
		expect(eventBorderVars({ barLeftColor: "#111111", barRightColor: "#222222", borderLeftColor: "#333333" })).toEqual({
			"--event-bar-left-color": "#111111",
			"--event-bar-right-color": "#222222",
			"--event-border-left-color": "#333333",
		})
	})

	it("emits nothing for a plain event", () => {
		expect(eventBorderVars({})).toEqual({})
	})

	it("emits only the variables that are set", () => {
		expect(eventBorderVars({ barRightColor: "#222222" })).toEqual({
			"--event-bar-right-color": "#222222",
		})
	})
})
