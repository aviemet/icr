import { isEmpty } from "es-toolkit/compat"
import React from "react"

import { Select } from "@/components/Inputs"
import { useGetEmployeesAsOptions } from "@/queries"

import { type AsyncDropdown } from "."

type EmployeeValueKey = "id" | "person_id"

interface ItemsDropdownProps extends Omit<AsyncDropdown<Schema.EmployeesOptions>, "name"> {
	ref?: React.Ref<HTMLInputElement>
	name?: string
	valueKey?: EmployeeValueKey
}

export function EmployeesDropdown({
	label = "Employee",
	name = "employee_id",
	valueKey = "id",
	initialData,
	value,
	ref,
	...props
}: ItemsDropdownProps) {
	const { data, isStale, refetch } = useGetEmployeesAsOptions({
		initialData,
	})

	return <Select
		ref={ ref }
		label={ label }
		name={ name }
		options={ !data
			? []
			: data.map(employee => ({
				label: employee.person.name,
				value: valueKey === "person_id" ? (employee.person.id ?? "") : employee.id,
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
