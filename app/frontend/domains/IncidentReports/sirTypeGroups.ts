export type SirTypeOption = Schema.IncidentReportsSirFormsOption
export type SirTypeGroup = Schema.IncidentReportsSirFormsTypeGroup
export type SirAgencyField = Schema.IncidentReportsSirFormsAgencyField
export type SirAgency = Schema.IncidentReportsSirFormsAgency
export type SirFormCatalog = Schema.IncidentReportsSirForm

export function sirTypeLabel(value: string, groups: SirTypeGroup[]): string {
	for(const group of groups) {
		const match = group.options.find(option => option.value === value)
		if(match) return match.label
	}
	return value
}

export function sirOptionLabel(value: string | null | undefined, options: SirTypeOption[]): string {
	if(!value) return "-"
	const match = options.find(option => option.value === value)
	return match?.label || value
}

export function sirAnswer(report: object, key: string): unknown {
	return Reflect.get(report, key)
}
