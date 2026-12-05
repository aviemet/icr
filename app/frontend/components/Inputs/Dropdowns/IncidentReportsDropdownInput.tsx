import { isEmpty } from "es-toolkit/compat"
import React from "react"

import { Select } from "@/components/Inputs"
import { useGetIncidentReportsAsOptions } from "@/queries/incidentReports"

import { type AsyncDropdown } from "."

interface ItemsDropdownProps extends Omit<AsyncDropdown<{ id: string, label: string }>, "name"> {
	ref?: React.Ref<HTMLInputElement>
	name?: string
}

export function IncidentReportsDropdown({
	label = "Incident Report",
	name = "incident_report_id",
	initialData,
	value,
	ref,
	...props
}: ItemsDropdownProps) {
	const { data, isStale, refetch } = useGetIncidentReportsAsOptions({
		initialData,
	})

	return <Select
		ref={ ref }
		label={ label }
		name={ name }
		options={ !data
			? []
			: data.map(report => ({
				label: report.label,
				value: report.id,
			}))
		}
		onDropdownOpen={ () => {
			if(isEmpty(data) || isStale) refetch()
		} }
		searchable
		clearable
		value={ value }
		{ ...props }
	/>
}
