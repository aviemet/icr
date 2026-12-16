import { type EmployeeShowRecord } from "@/domains/Employees/employeeShowRecord"

import { EmployeeProfileForm } from "./Form"

interface EmployeeProfileProps {
	employee: EmployeeShowRecord
}

export function EmployeeProfile({ employee }: EmployeeProfileProps) {
	return <EmployeeProfileForm employee={ employee } />
}
