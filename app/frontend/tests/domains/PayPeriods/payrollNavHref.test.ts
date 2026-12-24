import { describe, expect, it } from "vitest"

import { payrollNavHref } from "@/domains/PayPeriods/payrollNavHref"
import { Routes } from "@/lib"

function canWith(grants: string[]) {
	return (resource: string, action: string) => grants.includes(`${resource}.${action}`)
}

describe("payrollNavHref", () => {
	it("sends payroll staff to the payroll home", () => {
		expect(payrollNavHref(canWith(["timesheets.index", "pay_periods.own_index"]))).toBe(Routes.payrollPeriods())
	})

	it("sends employees without payroll access to their own periods", () => {
		expect(payrollNavHref(canWith(["pay_periods.own_index"]))).toBe(Routes.myPayrollPeriods())
	})

	it("hides payroll for users with neither permission", () => {
		expect(payrollNavHref(canWith([]))).toBeNull()
	})
})
