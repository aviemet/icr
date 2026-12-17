import { type ServerTableFilterField, type ServerTableFilterValues } from "@/components/Table/serverTableFilters"

import {
	APPLICANT_HIRING_STATES,
	DEFAULT_APPLICANT_HIRING_STATES,
	defaultApplicantColumnFilters,
	type ApplicantColumnFilters,
	type ApplicantHiringState,
} from "./filterApplicants"

export const applicantServerFilterFields: ServerTableFilterField[] = [
	{ param: "first_name", kind: "text" },
	{ param: "last_name", kind: "text" },
	{ param: "job_title", kind: "text" },
	{ param: "job_titles", kind: "multi" },
	{ param: "hiring_states", kind: "multi", default: DEFAULT_APPLICANT_HIRING_STATES },
	{ param: "eligible_for_hire", kind: "text" },
]

export const applicantServerFilterOnly = [
	"employees",
	"pagination",
	"job_title_options",
	"can_updates",
]

function isApplicantHiringState(value: string): value is ApplicantHiringState {
	return APPLICANT_HIRING_STATES.some(state => state === value)
}

export function applicantFiltersFromServerValues(
	values: ServerTableFilterValues,
): ApplicantColumnFilters {
	const hiringStatesValue = values.hiring_states
	const hiringStates = Array.isArray(hiringStatesValue)
		? hiringStatesValue.filter(isApplicantHiringState)
		: defaultApplicantColumnFilters.hiringStates

	const jobTitlesValue = values.job_titles

	return {
		firstName: typeof values.first_name === "string" ? values.first_name : "",
		lastName: typeof values.last_name === "string" ? values.last_name : "",
		jobTitle: typeof values.job_title === "string" ? values.job_title : "",
		jobTitles: Array.isArray(jobTitlesValue) ? jobTitlesValue : [],
		hiringStates,
		eligibleForHire: typeof values.eligible_for_hire === "string" ? values.eligible_for_hire : "",
	}
}
