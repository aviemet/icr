import {
	emptyDateRangeFilterValue,
	type DateRangeFilterValue,
} from "@/components/Table/Filters"

export type EmployeeStatus = Schema.EmployeesIndex["status"]

export const EMPLOYEE_STATUSES: EmployeeStatus[] = [
	"employed",
	"terminated",
]

export type EmployeeColumnFilters = {
	firstName: string
	middleName: string
	lastName: string
	nickName: string
	jobTitle: string
	jobTitles: string[]
	hireDate: DateRangeFilterValue
	number: string
	preferredLanguage: string
	endDate: DateRangeFilterValue
	department: string
	overtimePolicies: string[]
	loginEmail: string
	communicationNotes: string
	terminationReason: string
	eligibleForRehire: string
}

export const emptyEmployeeColumnFilters: EmployeeColumnFilters = {
	firstName: "",
	middleName: "",
	lastName: "",
	nickName: "",
	jobTitle: "",
	jobTitles: [],
	hireDate: { ...emptyDateRangeFilterValue },
	number: "",
	preferredLanguage: "",
	endDate: { ...emptyDateRangeFilterValue },
	department: "",
	overtimePolicies: [],
	loginEmail: "",
	communicationNotes: "",
	terminationReason: "",
	eligibleForRehire: "",
}

export function employeeJobTitleName(employee: Schema.EmployeesIndex) {
	return String(employee.job_title?.name ?? "")
}

export function employeeDepartmentName(employee: Schema.EmployeesIndex) {
	return employee.job_title?.department?.name ?? ""
}
