import { type ClientHoursSlice } from "@/domains/PayPeriods/clientShiftEmployees"
import { type EmployeeHoursMap } from "@/domains/PayPeriods/periodTypes"
import { type IhssMonthUsage } from "@/features"

export interface IhssToggleDelta {
	id: string
	ihss: boolean
	ihss_hours?: number | null
	ihss_requested_hours?: number
	ihss_applied_hours?: number
	ihss_applied_hours_by_occurrence?: Record<string, number>
	ihss_month_usage?: IhssMonthUsage
	shift_ot_hours: Record<string, number>
	employee_hours?: EmployeeHoursMap
	ihss_hours_used?: number
	employee_client_hours?: Record<string, ClientHoursSlice>
}

export function applyIhssToggleToShifts(
	shifts: Schema.ShiftsReview[],
	delta: IhssToggleDelta,
): Schema.ShiftsReview[] {
	return shifts.map(row => (
		row.id === delta.id
			? {
				...row,
				ihss: delta.ihss,
				ihss_hours: delta.ihss ? (delta.ihss_hours ?? delta.ihss_requested_hours ?? undefined) : undefined,
			}
			: row
	))
}

export function mergeShiftOtHours(
	current: Record<string, number>,
	delta: Record<string, number>,
): Record<string, number> {
	return { ...current, ...delta }
}

export function mergeAppliedHours(
	current: Record<string, number>,
	delta?: Record<string, number>,
): Record<string, number> {
	if(!delta) return current
	return { ...current, ...delta }
}
