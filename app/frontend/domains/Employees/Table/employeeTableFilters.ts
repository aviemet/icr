import {
	emptyDateRangeFilterValue,
	type DateRangeFilterValue,
} from "@/components/Table/Filters"
import {
	type ServerTableFilterField,
	type ServerTableFilterValues,
} from "@/components/Table/serverTableFilters"

import { type EmployeeColumnFilters } from "./filterEmployees"

export const employeeServerFilterFields: ServerTableFilterField[] = [
	{ param: "first_name", kind: "text" },
	{ param: "middle_name", kind: "text" },
	{ param: "last_name", kind: "text" },
	{ param: "nick_name", kind: "text" },
	{ param: "job_title", kind: "text" },
	{ param: "job_titles", kind: "multi" },
	{ param: "active_at", kind: "date_range" },
	{ param: "number", kind: "text" },
	{ param: "preferred_language", kind: "text" },
	{ param: "inactive_at", kind: "date_range" },
	{ param: "department", kind: "text" },
	{ param: "overtime_policy", kind: "multi" },
	{ param: "login_email", kind: "text" },
	{ param: "communication_notes", kind: "text" },
	{ param: "termination_reason", kind: "text" },
	{ param: "eligible_for_hire", kind: "text" },
]

export const employeeServerFilterOnly = [
	"employees",
	"pagination",
	"job_title_options",
	"can_updates",
	"can_scope_employees",
	"workforce_view",
]

function isDateRangeValue(value: string | string[] | DateRangeFilterValue | undefined): value is DateRangeFilterValue {
	return typeof value === "object" && value !== null && !Array.isArray(value) && "start" in value && "end" in value
}

export function employeeFiltersFromServerValues(
	values: ServerTableFilterValues,
): EmployeeColumnFilters {
	const jobTitlesValue = values.job_titles
	const overtimePolicyValue = values.overtime_policy
	const hireDateValue = values.active_at
	const endDateValue = values.inactive_at

	return {
		firstName: textFilterValue(values.first_name),
		middleName: textFilterValue(values.middle_name),
		lastName: textFilterValue(values.last_name),
		nickName: textFilterValue(values.nick_name),
		jobTitle: textFilterValue(values.job_title),
		jobTitles: Array.isArray(jobTitlesValue) ? jobTitlesValue : [],
		hireDate: isDateRangeValue(hireDateValue)
			? hireDateValue
			: { ...emptyDateRangeFilterValue },
		number: textFilterValue(values.number),
		preferredLanguage: textFilterValue(values.preferred_language),
		endDate: isDateRangeValue(endDateValue)
			? endDateValue
			: { ...emptyDateRangeFilterValue },
		department: textFilterValue(values.department),
		overtimePolicies: Array.isArray(overtimePolicyValue) ? overtimePolicyValue : [],
		loginEmail: textFilterValue(values.login_email),
		communicationNotes: textFilterValue(values.communication_notes),
		terminationReason: textFilterValue(values.termination_reason),
		eligibleForRehire: textFilterValue(values.eligible_for_hire),
	}
}

function textFilterValue(value: string | string[] | DateRangeFilterValue | undefined) {
	return typeof value === "string" ? value : ""
}
