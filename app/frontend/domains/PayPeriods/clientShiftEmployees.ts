export type ClientPeriodEmployee = {
	id: string
	name: string
	slug: string
}

export type ClientShiftEmployeeOption = {
	value: string
	label: string
}

export function employeeOptionsFromEmployees(
	employees: ClientPeriodEmployee[],
): ClientShiftEmployeeOption[] {
	return [...employees]
		.map(employee => ({
			value: employee.id,
			label: employee.name,
		}))
		.sort((left, right) => left.label.localeCompare(right.label))
}

export function defaultEmployeeId(
	shifts: Schema.ShiftsReview[],
	options: ClientShiftEmployeeOption[],
): string | null {
	if(options.length === 0) return null

	const pendingOption = options.find(option =>
		shifts.some(shift =>
			String(shift.employee_id) === option.value && !shift.facilitator_approved_at,
		),
	)

	return pendingOption?.value ?? options[0].value
}

export function resolveSelectedEmployeeId(
	current: string | null,
	shifts: Schema.ShiftsReview[],
	options: ClientShiftEmployeeOption[],
): string | null {
	if(current && options.some(option => option.value === current)) {
		return current
	}

	return defaultEmployeeId(shifts, options)
}

export function shiftsForEmployee(
	shifts: Schema.ShiftsReview[],
	employeeId: string | null,
): Schema.ShiftsReview[] {
	if(!employeeId) return []

	return shifts.filter(shift => String(shift.employee_id) === employeeId)
}

export type ClientHoursSlice = {
	regular_hours: number
	ot_hours: number
	double_time_hours: number
	ihss_hours: number
}

export const EMPTY_CLIENT_HOURS: ClientHoursSlice = {
	regular_hours: 0,
	ot_hours: 0,
	double_time_hours: 0,
	ihss_hours: 0,
}
