export const REPORT_CATEGORIES = ["payroll", "ihss", "people", "clients", "incidents", "medications", "audit"] as const

export type ReportCategory = typeof REPORT_CATEGORIES[number]

export type { ReportCategory as default }
