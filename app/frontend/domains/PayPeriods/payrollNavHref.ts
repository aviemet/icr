import { Routes } from "@/lib"

type Can = (resource: string, action: string) => boolean

export function payrollNavHref(can: Can) {
	if(can("timesheets", "index")) return Routes.payrollPeriods()
	if(can("pay_periods", "own_index")) return Routes.myPayrollPeriods()
	return null
}
