import clsx from "clsx"

import { Box } from "@/components"
import { useFormField } from "@/components/Form"
import { Checkbox } from "@/components/Inputs"
import { pageChrome } from "@/components/PageChrome"

import * as classes from "./IncidentTypeChecks.css"
import { type SirTypeGroup } from "./sirTypeGroups"

function selectedTypes(value: unknown): string[] {
	if(!Array.isArray(value)) return []
	return value.map(String)
}

interface IncidentTypeChecksProps {
	groups: SirTypeGroup[]
}

export function IncidentTypeChecks({ groups }: IncidentTypeChecksProps) {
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
		<Box className={ classes.masonry }>
			{ groups.map(group => (
				<Box
					key={ group.key }
					className={ clsx(pageChrome.tintedSurface, classes.block) }
				>
					<Box className={ classes.title }>{ group.label }</Box>
					<Box className={ classes.options }>
						{ group.options.map(option => (
							<Checkbox
								key={ `${group.key}-${option.value}` }
								label={ option.label }
								checked={ selected.includes(option.value) }
								onChange={ event => toggle(option.value, event.currentTarget.checked) }
							/>
						)) }
					</Box>
				</Box>
			)) }
		</Box>
	)
}
