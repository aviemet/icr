export type ApplicantHiringState = "open" | "offered" | "closed"

export const APPLICANT_HIRING_STATES: ApplicantHiringState[] = [
	"open",
	"offered",
	"closed",
]

export const DEFAULT_APPLICANT_HIRING_STATES: ApplicantHiringState[] = [
	"open",
	"offered",
]

export type ApplicantColumnFilters = {
	firstName: string
	lastName: string
	jobTitle: string
	jobTitles: string[]
	hiringStates: ApplicantHiringState[]
	eligibleForHire: string
}

export const defaultApplicantColumnFilters: ApplicantColumnFilters = {
	firstName: "",
	lastName: "",
	jobTitle: "",
	jobTitles: [],
	hiringStates: DEFAULT_APPLICANT_HIRING_STATES,
	eligibleForHire: "",
}

export function applicantJobTitleName(employee: Schema.EmployeesIndex) {
	return String(employee.desired_job_title?.name ?? employee.job_title?.name ?? "")
}
