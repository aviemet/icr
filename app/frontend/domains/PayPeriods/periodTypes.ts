import { formatter } from "@/lib"

export type FinalizeBlockedReason =
	| "already_finalized"
	| "before_period_end"
	| "pending_approvals"
	| "not_calculated"
	| null

export interface EmployeeHoursMap {
	regular_hours?: number
	ot_hours?: number
	double_time_hours?: number
	ihss_hours?: number
	company_hours?: number
	pto_hours?: number
	sick_hours?: number
	holiday_hours?: number
}

export interface EmployeeExceptionsMap {
	exception_count?: number
}

export interface UnreviewedShiftRow {
	id: string
	starts_at?: string
	client_names: string[]
}

export interface PayrollIndexSummary {
	total_count: number
	approved_count: number
	pending_count: number
	flagged_count: number
	facilitator_pending_shift_count?: number
	overtime_hours?: number
	pay_period_id?: string
	pay_period_slug?: string
	starts_at?: string
	ends_at?: string
	payroll_due_date?: string
	finalized_at?: string
	run_status?: string
}

export function employeeTotalHours(hours: EmployeeHoursMap) {
	return (hours.ihss_hours ?? 0) +
		(hours.company_hours ?? 0) +
		(hours.pto_hours ?? 0) +
		(hours.sick_hours ?? 0) +
		(hours.holiday_hours ?? 0)
}

export function periodRangeLabel(periodDates: [string | Date, string | Date] | undefined) {
	const periodStart = periodDates?.[0]
	const periodEnd = periodDates?.[1]
	if(!periodStart || !periodEnd) return ""

	return formatter.datetime.range(periodStart, periodEnd)
}
