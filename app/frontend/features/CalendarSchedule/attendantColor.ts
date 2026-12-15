import { CATEGORY_EVENT_COLOR } from "./coverage"

export const ATTENDANT_COLOR_ENTITY = "employees"

export type ColorMappedClient = Pick<
	Schema.ClientsOptions | Schema.ClientsPersisted,
	"color_mappings" | "custom_attendant_colors"
>
export type ColorMappedEmployee = Pick<Schema.EmployeesPersisted | Schema.EmployeesOptions, "id" | "color">

export function attendantColor(
	client: ColorMappedClient | null | undefined,
	employee: ColorMappedEmployee,
): string | undefined {
	if(client?.custom_attendant_colors === true) {
		const mapped = client.color_mappings[ATTENDANT_COLOR_ENTITY]?.[employee.id]
		if(mapped) return mapped
	}

	return employee.color
}

interface ShiftEventColorInput {
	client: ColorMappedClient | null | undefined
	employee: ColorMappedEmployee | null | undefined
	serviceTypeColor: string | undefined
	isShift: boolean
}

export function shiftEventColor({ client, employee, serviceTypeColor, isShift }: ShiftEventColorInput): string | undefined {
	const attendant = employee ? attendantColor(client, employee) : undefined

	return attendant ?? serviceTypeColor ?? (isShift ? undefined : CATEGORY_EVENT_COLOR)
}
