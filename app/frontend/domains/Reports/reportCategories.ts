import { type IconType } from "react-icons"

import {
	ClientIcon,
	ClockIcon,
	EmployeeIcon,
	HelpingIcon,
	MedicationIcon,
	SecurityIcon,
	WarningTriangleIcon,
} from "@/components/Icons"
import { REPORT_CATEGORIES, type ReportCategory } from "@/types/ReportCategory"

export const REPORT_CATEGORY_ICONS: Record<ReportCategory, IconType> = {
	payroll: ClockIcon,
	ihss: HelpingIcon,
	people: EmployeeIcon,
	clients: ClientIcon,
	incidents: WarningTriangleIcon,
	medications: MedicationIcon,
	audit: SecurityIcon,
}

interface CatalogReport {
	name: string
	description: string
	category: ReportCategory
}

export interface ReportCategoryGroup<Report extends CatalogReport> {
	category: ReportCategory
	reports: Report[]
}

export function reportMatchesQuery(report: CatalogReport, query: string) {
	const normalizedQuery = query.trim().toLowerCase()
	if(!normalizedQuery) return true

	return `${report.name} ${report.description}`.toLowerCase().includes(normalizedQuery)
}

export function groupReportsByCategory<Report extends CatalogReport>(reports: Report[]): ReportCategoryGroup<Report>[] {
	return REPORT_CATEGORIES
		.map(category => ({ category, reports: reports.filter(report => report.category === category) }))
		.filter(group => group.reports.length > 0)
}
