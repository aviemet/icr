import React from "react"

import { useFormField, useFormFieldContext } from "@/components/Form"
import { Checkbox } from "@/components/Inputs"
import { useCheckboxState } from "@/lib/hooks"

import { tableRows, type Permissions } from "./formData"
import * as classes from "./PermissionsSection.css"

export interface ColumnToggleProps {
	permission: keyof Permissions
	label: string
}

export function ColumnToggle({ permission, label }: ColumnToggleProps) {
	const { getValue, setValue } = useFormFieldContext()
	const [isAdmin] = useFormField("permissions.admin")

	const { length, selected } = tableRows.reduce(({ length: currentLength, selected: currentSelected }, row) => {
		if(row.permissions.includes(permission)) {
			currentLength++
			if(getValue(`permissions.${row.model}.${permission}`) === true) {
				currentSelected++
			}
		}
		return { length: currentLength, selected: currentSelected }
	}, { length: 0, selected: 0 })

	const { allChecked, indeterminate } = useCheckboxState(length, selected)

	const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
		tableRows.forEach(row => {
			if(row.permissions.includes(permission)) {
				setValue(`permissions.${row.model}.${permission}`, event.target.checked)
			}
		})
	}

	return (
		<span className={ classes.columnHeader }>
			<Checkbox
				onChange={ handleChange }
				checked={ allChecked }
				indeterminate={ indeterminate }
				disabled={ isAdmin === true }
				aria-label={ `Toggle ${label} for all record types` }
			/>
			{ label }
		</span>
	)
}
