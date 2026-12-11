import { Stack, Text } from "@/components"
import { useFormField } from "@/components/Form"
import { Checkbox } from "@/components/Inputs"

import { SIR_TYPE_GROUPS } from "./sirTypeGroups"

function selectedTypes(value: unknown): string[] {
	if(!Array.isArray(value)) return []
	return value.map(String)
}

export function IncidentTypeChecks() {
	const [fieldValue, setFieldValue] = useFormField("incident_report.incident_types", [])
	const selected = selectedTypes(fieldValue)

	const toggle = (typeKey: string, checked: boolean) => {
		if(checked) {
			setFieldValue(selected.includes(typeKey) ? selected : [...selected, typeKey])
			return
		}
		setFieldValue(selected.filter(value => value !== typeKey))
	}

	return (
		<Stack gap="md">
			{ SIR_TYPE_GROUPS.map(group => (
				<Stack key={ group.key } gap="xs">
					<Text fw={ 600 }>{ group.label }</Text>
					{ group.options.map(option => (
						<Checkbox
							key={ `${group.key}-${option.value}` }
							label={ option.label }
							checked={ selected.includes(option.value) }
							onChange={ event => toggle(option.value, event.currentTarget.checked) }
						/>
					)) }
				</Stack>
			)) }
		</Stack>
	)
}
