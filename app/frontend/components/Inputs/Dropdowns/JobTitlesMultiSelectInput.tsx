import { isEmpty } from "es-toolkit/compat"

import { MultiSelect } from "@/components/Inputs"
import { useGetJobTitlesAsOptions } from "@/queries/jobTitles"

import { type AsyncMultiSelect } from "."

export interface JobTitlesMultiSelectProps extends Omit<AsyncMultiSelect<Schema.EmployeeJobTitlesOptions>, "name"> {
	name?: string
}

export function JobTitlesMultiSelect({
	label = "Job Titles",
	name = "job_title_ids",
	initialData,
	...props
}: JobTitlesMultiSelectProps) {
	const { data, isStale, refetch } = useGetJobTitlesAsOptions({
		initialData,
	})

	return (
		<MultiSelect
			label={ label }
			name={ name }
			options={ data === undefined
				? []
				: data.map(jobTitle => ({
					label: jobTitle.name,
					value: jobTitle.id,
				})) }
			onDropdownOpen={ () => {
				if(isEmpty(data) || isStale) refetch()
			} }
			searchable
			clearable
			{ ...props }
		/>
	)
}
