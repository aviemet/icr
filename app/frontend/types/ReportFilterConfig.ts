export interface ReportFilterOption {
	value: string
	label: string
}

interface ReportFilterBase {
	label: string
	required: boolean
}

export type ReportDateRange = {
	start: string
	end: string
}

export type ReportFilterConfig =
	| (ReportFilterBase & { type: "integer", default?: number, min?: number })
	| (ReportFilterBase & { type: "boolean", default?: boolean })
	| (ReportFilterBase & { type: "date_range", default?: ReportDateRange })
	| (ReportFilterBase & { type: "pay_period", default?: string, options: ReportFilterOption[] })
	| (ReportFilterBase & { type: "select", default?: string, options: ReportFilterOption[] })
	| (ReportFilterBase & { type: "client" | "employee", default?: string })

export type ReportFilterType = ReportFilterConfig["type"]

export type { ReportFilterConfig as default }
