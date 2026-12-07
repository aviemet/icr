import React, { useCallback } from "react"

import { Table } from "@/components"
import { useFormField, useFormFieldContext } from "@/components/Form"
import { Checkbox, Switch } from "@/components/Inputs"
import { useCheckboxState } from "@/lib/hooks"

import { permissionColumns } from "./formData"

export interface SwitchRowProps {
	label: string
	model: string
	permissions: string[]
}

export function SwitchRow({ label, model, permissions }: SwitchRowProps) {
	const { getValue, setValue } = useFormFieldContext()
	const [isAdmin] = useFormField("permissions.admin")

	const { length, selected } = permissions.reduce(({ length: currentLength, selected: currentSelected }, permission) => {
		currentLength++
		if(getValue(`permissions.${model}.${permission}`) === true) {
			currentSelected++
		}
		return { length: currentLength, selected: currentSelected }
	}, { length: 0, selected: 0 })

	const { allChecked, indeterminate } = useCheckboxState(length, selected)

	const setRow = useCallback((checked: boolean) => {
		permissions.forEach(permission => {
			setValue(`permissions.${model}.${permission}`, checked)
		})
	}, [permissions, setValue, model])

	return (
		<Table.Row>
			<Table.Cell>
				<Checkbox
					onChange={ (event) => setRow(event.target.checked) }
					checked={ allChecked }
					indeterminate={ indeterminate }
					disabled={ isAdmin === true }
				/>
			</Table.Cell>
			<Table.Cell>{ label }</Table.Cell>
			{ permissionColumns.map(permission => {
				if(!permissions.includes(permission)) {
					return <Table.Cell key={ `${model}_${permission}` } />
				}

				return (
					<Table.Cell key={ `${model}_${permission}` }>
						<Switch
							name={ `permissions.${model}.${permission}` }
							disabled={ isAdmin === true }
						/>
					</Table.Cell>
				)
			}) }
		</Table.Row>
	)
}
