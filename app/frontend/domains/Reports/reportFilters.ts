import { type DateInputValue } from "@/components/Inputs"
import { formatter } from "@/lib"
import { type ReportDateRange, type ReportFilterConfig } from "@/types/ReportFilterConfig"

export type ReportFilterValue = number | boolean | string | ReportDateRange | null

export type ReportFilterValues = Record<string, ReportFilterValue>

export type ReportOutputFormat = "xlsx" | "csv"

export const REPORT_OUTPUT_FORMATS: ReportOutputFormat[] = ["xlsx", "csv"]

export function isReportOutputFormat(value: string): value is ReportOutputFormat {
	return value === "xlsx" || value === "csv"
}

export function initialReportFilterValue(config: ReportFilterConfig): ReportFilterValue {
	if(config.type === "boolean") return config.default ?? false

	return config.default ?? null
}

export function initialReportFilterValues(schema: Record<string, ReportFilterConfig>): ReportFilterValues {
	return Object.fromEntries(
		Object.entries(schema).map(([name, config]) => [name, initialReportFilterValue(config)]),
	)
}

export function isReportDateRange(value: ReportFilterValue): value is ReportDateRange {
	return typeof value === "object" && value !== null
}

function isoDate(value: string | Date | null | undefined) {
	if(!value) return null

	return formatter.datetime.dateUrl(value)
}

export function dateRangeFromInput(value: DateInputValue): ReportDateRange | null {
	if(!Array.isArray(value)) return null

	const start = isoDate(value[0])
	const end = isoDate(value[1])
	if(!start || !end) return null

	return { start, end }
}
