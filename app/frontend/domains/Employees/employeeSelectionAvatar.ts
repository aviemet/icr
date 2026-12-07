import { initials } from "@/lib/strings"

export function employeeSelectionAvatar(employee: Pick<Schema.EmployeesIndex, "color" | "person">) {
	const fullName = `${employee.person.first_name ?? ""} ${employee.person.last_name ?? ""}`.trim()

	return {
		color: employee.color ?? "gray",
		initials: initials(fullName) ?? "?",
	}
}
