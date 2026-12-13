import dayjs from "dayjs"

export interface SirTitleVars {
	client_name: string
	first_name: string
	last_name: string
	first_initial: string
	last_initial: string
	client_uci: string
	regional_center: string
}

export function formatSirTitle(
	template: string,
	incidentAt: Date,
	reportOn: Date,
	vars: SirTitleVars,
): string {
	let result = template
	Object.entries(vars).forEach(([key, value]) => {
		result = result.replace(new RegExp(`\\{${key}\\}`, "g"), value)
	})

	return result.replace(
		/\{(incident_date|incident_time|report_date)(?::([YMDHhmsAa\-/ :,]+))?\}/g,
		(_match, key: string, format?: string) => {
			const time = key === "report_date" ? reportOn : incidentAt
			const fallback = key === "incident_time" ? "h:mm A" : "MMMM D, YYYY"
			return dayjs(time).format(format || fallback)
		},
	)
}
