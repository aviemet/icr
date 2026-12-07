import { useState } from "react"

import { useFormField } from "@/components/Form"
import { FullColorInput, HiddenInput, Switch } from "@/components/Inputs"
import { DEFAULT_BRAND_COLOR } from "@/lib/brandColor"

import { ServiceTypeSettingRow } from "./ServiceTypeSettingRow"

interface OptionalColorFieldProps {
	name: string
	label: string
	description: string
	initialValue?: string | null
}

export function OptionalColorField({ name, label, description, initialValue }: OptionalColorFieldProps) {
	const [enabled, setEnabled] = useState(Boolean(initialValue))
	const [, setFieldValue] = useFormField(name)
	const startingColor = initialValue || DEFAULT_BRAND_COLOR
	const toggleId = `${ name }_enabled`

	const handleToggle = (checked: boolean) => {
		setFieldValue(checked ? startingColor : "")
		setEnabled(checked)
	}

	return (
		<ServiceTypeSettingRow label={ label } description={ description } htmlFor={ toggleId }>
			{ enabled
				? <FullColorInput name={ name } initialValue={ startingColor } restrictLightness={ false } wrapper={ false } />
				: <HiddenInput name={ name } value="" readOnly /> }
			<Switch
				id={ toggleId }
				checked={ enabled }
				onChange={ (event) => handleToggle(event.currentTarget.checked) }
				style={ { paddingBlock: 0 } }
			/>
		</ServiceTypeSettingRow>
	)
}
