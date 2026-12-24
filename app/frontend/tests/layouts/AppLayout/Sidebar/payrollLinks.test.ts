import { describe, expect, it } from "vitest"

import { buildPayrollLinks } from "@/layouts/AppLayout/Sidebar/payrollLinks"
import { Routes } from "@/lib"
import { type FeatureKey } from "@/lib/hooks/useFeatures"
import { i18n } from "@/lib/i18n"

type Grant = `${string}:${string}`

function canFor(grants: Grant[]) {
	return (resource: string, action: string) => grants.includes(`${resource}:${action}`)
}

function enabledFor(features: FeatureKey[]) {
	return (feature: FeatureKey) => features.includes(feature)
}

function linkKeys(grants: Grant[], features: FeatureKey[]) {
	return buildPayrollLinks(canFor(grants), enabledFor(features), i18n.t)?.children.map(link => link.key) ?? []
}

describe("buildPayrollLinks", () => {
	it("shows Clock to an employee who can clock in", () => {
		expect(linkKeys(["pay_periods:own_index", "clock_entries:create"], ["evv_clock"])).toContain("clock")
	})

	it("hides EVV Review from an employee without review permission", () => {
		expect(linkKeys(["pay_periods:own_index", "clock_entries:create"], ["evv_clock"])).not.toContain("evv_review")
	})

	it("shows EVV Review to a reviewer", () => {
		expect(linkKeys(["timesheets:index", "clock_entries:review"], ["evv_clock"])).toContain("evv_review")
	})

	it("hides Clock and EVV Review when the evv_clock flag is off", () => {
		const keys = linkKeys(["timesheets:index", "clock_entries:create", "clock_entries:review"], [])

		expect(keys).not.toContain("clock")
		expect(keys).not.toContain("evv_review")
	})

	it("points the Payroll parent at Clock when Clock is the only destination", () => {
		const nav = buildPayrollLinks(canFor(["clock_entries:create"]), enabledFor(["evv_clock"]), i18n.t)

		expect(nav?.href).toBe(Routes.clock())
		expect(nav?.children).toEqual([])
		expect(nav?.isActive(["clock"])).toBe(true)
	})

	it("points the Payroll parent at pay periods when the user can see them", () => {
		const nav = buildPayrollLinks(canFor(["pay_periods:own_index", "clock_entries:create"]), enabledFor(["evv_clock"]), i18n.t)

		expect(nav?.href).toBe(Routes.myPayrollPeriods())
	})

	it("returns null when the user has no payroll destinations", () => {
		expect(buildPayrollLinks(canFor([]), enabledFor(["evv_clock"]), i18n.t)).toBeNull()
	})

	it("highlights the Payroll parent on pay periods and leaves child paths to the children", () => {
		const nav = buildPayrollLinks(
			canFor(["timesheets:index", "clock_entries:create", "clock_entries:review"]),
			enabledFor(["evv_clock"]),
			i18n.t,
		)

		expect(nav?.isActive(["payroll"])).toBe(true)
		expect(nav?.isActive(["evv"])).toBe(false)
		expect(nav?.isActive(["clock"])).toBe(false)
	})
})
