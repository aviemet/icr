import { describe, expect, it } from "vitest"

import { isWithinClockWindow } from "@/domains/Clock/clockWindow"

const now = new Date(2026, 11, 24, 12, 0)

describe("isWithinClockWindow", () => {
	it("includes a shift scheduled today", () => {
		expect(isWithinClockWindow(new Date(2026, 11, 24, 9, 0), new Date(2026, 11, 24, 17, 0), now)).toBe(true)
	})

	it("includes an overnight shift that started yesterday", () => {
		expect(isWithinClockWindow(new Date(2026, 11, 23, 22, 0), new Date(2026, 11, 24, 6, 0), now)).toBe(true)
	})

	it("includes a shift that starts tonight and ends tomorrow", () => {
		expect(isWithinClockWindow(new Date(2026, 11, 24, 22, 0), new Date(2026, 11, 25, 6, 0), now)).toBe(true)
	})

	it("excludes a shift that ended at midnight", () => {
		expect(isWithinClockWindow(new Date(2026, 11, 23, 16, 0), new Date(2026, 11, 24, 0, 0), now)).toBe(false)
	})

	it("excludes a shift tomorrow", () => {
		expect(isWithinClockWindow(new Date(2026, 11, 25, 9, 0), new Date(2026, 11, 25, 17, 0), now)).toBe(false)
	})

	it("rejects unparseable times", () => {
		expect(isWithinClockWindow("nope", "nope", now)).toBe(false)
	})
})
