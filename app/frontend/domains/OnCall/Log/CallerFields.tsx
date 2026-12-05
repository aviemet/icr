import { Switch as MantineSwitch } from "@mantine/core"
import { useState } from "react"
import { useTranslation } from "react-i18next"

import { Stack } from "@/components"
import { useFormField } from "@/components/Form"
import { Select, TextInput } from "@/components/Inputs"

export interface CallerEmployeeOption {
	value: string
	label: string
}

export interface CallerEmployeeGroup {
	group: string
	items: CallerEmployeeOption[]
}

function labelForEmployee(groups: CallerEmployeeGroup[], employeeId: string | null) {
	if(!employeeId) return ""

	for(const group of groups) {
		const match = group.items.find(item => item.value === employeeId)
		if(match) return match.label
	}

	return ""
}

export interface CallerFieldsProps {
	groups: CallerEmployeeGroup[]
	defaultCallerIsEmployee?: boolean
}

export function CallerFields({
	groups,
	defaultCallerIsEmployee = true,
}: CallerFieldsProps) {
	const { t } = useTranslation()
	const [, setEmployeeId] = useFormField("log_entry.caller_employee_id")
	const [, setCallerName] = useFormField("log_entry.caller_name")
	const [callerIsEmployee, setCallerIsEmployee] = useState(defaultCallerIsEmployee)

	return (
		<Stack gap="xs">
			<MantineSwitch
				label={ t("views.on_call.log.form.caller_is_employee") }
				checked={ callerIsEmployee }
				onChange={ event => {
					const next = event.currentTarget.checked
					setCallerIsEmployee(next)
					if(!next) {
						setEmployeeId("")
					}
				} }
			/>
			{ callerIsEmployee
				? (
					<Select
						name="log_entry.caller_employee_id"
						label={ t("views.on_call.log.form.caller_name") }
						options={ groups }
						searchable
						clearable
						required
						onChange={ value => {
							const nextId = value ?? ""
							setEmployeeId(nextId)
							setCallerName(labelForEmployee(groups, nextId || null))
						} }
					/>
				)
				: (
					<TextInput
						name="log_entry.caller_name"
						label={ t("views.on_call.log.form.caller_name") }
						required
					/>
				) }
		</Stack>
	)
}
