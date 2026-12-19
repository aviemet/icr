import { type ComboboxData } from "@mantine/core"
import { isEmpty } from "es-toolkit/compat"
import React, { useMemo } from "react"

import { Select } from "@/components/Inputs"
import { useGetJobTitlesAsOptions } from "@/queries/jobTitles"

import { type AsyncDropdown } from "."

export interface JobTitlesDropdownProps extends Omit<AsyncDropdown<Schema.EmployeeJobTitlesOptions>, "name"> {
	name?: string
}

const UNGROUPED_LABEL = "Other"

export function groupJobTitlesByDepartment(
	jobTitles: Schema.EmployeeJobTitlesOptions[] | undefined,
): ComboboxData {
	if(!jobTitles?.length) return []

	const grouped = new Map<string, {
		departmentPosition: number | undefined
		items: { label: string, value: string, position: number | undefined }[]
	}>()

	for(const jobTitle of jobTitles) {
		const departmentName = jobTitle.department_name || UNGROUPED_LABEL
		const groupData: {
			departmentPosition: number | undefined
			items: { label: string, value: string, position: number | undefined }[]
		} = grouped.get(departmentName) ?? { departmentPosition: jobTitle.department_position, items: [] }
		groupData.items.push({ label: jobTitle.name, value: jobTitle.id, position: jobTitle.position })
		grouped.set(departmentName, groupData)
	}

	return [...grouped.entries()]
		.sort(([leftGroup, leftGroupData], [rightGroup, rightGroupData]) => {
			if(leftGroup === UNGROUPED_LABEL) return 1
			if(rightGroup === UNGROUPED_LABEL) return -1

			const leftPosition = leftGroupData.departmentPosition ?? Number.POSITIVE_INFINITY
			const rightPosition = rightGroupData.departmentPosition ?? Number.POSITIVE_INFINITY
			if(leftPosition !== rightPosition) return leftPosition - rightPosition

			return leftGroup.localeCompare(rightGroup)
		})
		.map(([group, groupData]) => ({
			group,
			items: groupData.items
				.sort((leftItem, rightItem) => {
					const leftPosition = leftItem.position ?? Number.POSITIVE_INFINITY
					const rightPosition = rightItem.position ?? Number.POSITIVE_INFINITY
					if(leftPosition !== rightPosition) return leftPosition - rightPosition

					return leftItem.label.localeCompare(rightItem.label)
				})
				.map(item => ({ label: item.label, value: item.value })),
		}))
}

export function JobTitlesDropdown({
	label = "Job Title",
	name = "job_title_id",
	initialData,
	...props
}: JobTitlesDropdownProps) {
	const { data, isStale, refetch } = useGetJobTitlesAsOptions({
		initialData,
	})

	const options = useMemo(() => groupJobTitlesByDepartment(data), [data])

	return (
		<Select
			label={ label }
			name={ name }
			options={ options }
			onDropdownOpen={ () => {
				if(isEmpty(data) || isStale) refetch()
			} }
			searchable
			clearable
			{ ...props }
		/>
	)
}
