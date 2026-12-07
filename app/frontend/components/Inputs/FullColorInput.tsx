import React from "react"

import { DEFAULT_BRAND_COLOR, resolveColor } from "@/lib/brandColor"

import { ColorPickerInput, type ColorPickerDropdownApi, type ColorPickerInputProps } from "./ColorPickerInput"
import { FullColorDropdown } from "./FullColorDropdown"


export interface FullColorInputProps extends Omit<ColorPickerInputProps, "dropdown" | "format"> {
	restrictLightness?: boolean
	footer?: (api: Pick<ColorPickerDropdownApi, "close">) => React.ReactNode
}

export function FullColorInput({
	restrictLightness = true,
	footer,
	initialValue,
	...props
}: FullColorInputProps) {
	return (
		<ColorPickerInput
			{ ...props }
			initialValue={ resolveColor(initialValue || DEFAULT_BRAND_COLOR, restrictLightness) }
			dropdown={ ({ value, setValue, close }) => (
				<FullColorDropdown
					value={ value }
					setValue={ setValue }
					restrictLightness={ restrictLightness }
					footer={ footer?.({ close }) }
				/>
			) }
		/>
	)
}
