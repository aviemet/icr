import { type EmployeeShowRecord } from "@/domains/Employees/employeeShowRecord"

import { EmployeeProfileForm } from "./Form"

interface EmployeeProfileProps {
	employee: EmployeeShowRecord
	matchingTagOptions?: Schema.MatchingTagsOptions[]
}

export function EmployeeProfile({ employee, matchingTagOptions }: EmployeeProfileProps) {
	return <EmployeeProfileForm employee={ employee } matchingTagOptions={ matchingTagOptions } />
}
