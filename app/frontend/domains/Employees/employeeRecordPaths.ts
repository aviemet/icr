import { Routes } from "@/lib"

export const PIPELINE_STATUSES = ["applicant", "offered", "declined", "withdrawn"] as const

type PipelineStatus = (typeof PIPELINE_STATUSES)[number]

export type EmployeePathRecord = {
	slug: string
	status: string
}

export function isPipelineStatus(status: string): status is PipelineStatus {
	return (PIPELINE_STATUSES as readonly string[]).includes(status)
}

export function employeeShowPath(employee: EmployeePathRecord, tab?: string): string {
	const path = isPipelineStatus(employee.status)
		? Routes.applicant(employee.slug)
		: Routes.employee(employee.slug)
	if(!tab) return path
	return `${path}?tab=${tab}`
}

export function employeeStatusPath(employee: EmployeePathRecord): string {
	return isPipelineStatus(employee.status)
		? Routes.statusApplicant(employee.slug)
		: Routes.statusEmployee(employee.slug)
}
