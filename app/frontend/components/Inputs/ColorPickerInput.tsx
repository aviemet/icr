import { ColorSwatch, Group, Input, Popover, type ColorPickerProps, type PopoverProps } from "@mantine/core"
import React, { useState } from "react"

import { useFormField, useFormFieldError, useIsFormBound } from "@/components/Form"
import { theme, vars } from "@/lib"

import { ColorPickerComponent } from "../ColorPicker"
import { InputWrapper } from "./InputWrapper"
import { Label } from "./Label"

import { type BaseInputProps } from "."

export interface ColorPickerDropdownApi {
	value: string
	setValue: (color: string) => void
	close: () => void
}

export interface ColorPickerInputProps extends Omit<BaseInputProps, "disableAutofill"> {
	ref?: React.Ref<HTMLButtonElement>
	label?: React.ReactNode
	value?: string
	initialValue?: string
	format?: ColorPickerProps["format"]
	id?: string
	size?: number
	swatchLabel?: string
	dropdownPosition?: PopoverProps["position"]
	error?: string
	dropdown?: (api: ColorPickerDropdownApi) => React.ReactNode
	onChange?: (color: string) => void
	onFocus?: () => void
	onOpenChange?: (opened: boolean) => void
	wrapperProps?: Record<string, unknown>
	children?: React.ReactNode
}

export function ColorPickerInput({
	label,
	id,
	name,
	required,
	size = 36,
	swatchLabel,
	dropdownPosition = "bottom",
	dropdown,
	onChange,
	onFocus,
	onOpenChange,
	value,
	initialValue,
	error,
	wrapper = true,
	wrapperProps,
	children,
	ref,
	...props
}: ColorPickerInputProps) {
	const isFormBound = useIsFormBound(name)
	const fieldError = useFormFieldError(name)
	const defaultSeed = isFormBound && value === undefined && initialValue !== undefined
		? initialValue
		: undefined
	const [fieldValue, setFieldValue] = useFormField(name, defaultSeed)
	const inputId = id || name
	const resolvedValue = value !== undefined
		? value
		: isFormBound
			? (typeof fieldValue === "string" ? fieldValue : (initialValue ?? ""))
			: value
	const resolvedError = error ?? fieldError
	const [opened, setOpened] = useState(false)

	const handleChange = (nextColor: string) => {
		setFieldValue(nextColor)
		onChange?.(nextColor)
	}

	const updateOpened = (next: boolean) => {
		setOpened(next)
		onOpenChange?.(next)
	}

	return (
		<InputWrapper wrapper={ wrapper } wrapperProps={ wrapperProps }>
			{ label && <Label required={ required } htmlFor={ inputId }>
				{ label }
			</Label> }
			<Group>
				<Popover position={ dropdownPosition } withArrow opened={ opened } onChange={ updateOpened }>
					<Popover.Target>
						<ColorSwatch
							ref={ ref }
							id={ inputId }
							component="button"
							type="button"
							color={ resolvedValue || initialValue || theme.primaryColor }
							size={ size }
							aria-label={ swatchLabel ?? (typeof label === "string" ? label : undefined) }
							radius="sm"
							onClick={ () => updateOpened(!opened) }
							style={ {
								cursor: "pointer",
								border: `1px solid ${ vars.colors.gray[3] }`,
							} }
						/>
					</Popover.Target>
					<Popover.Dropdown>
						{ dropdown
							? dropdown({ value: resolvedValue ?? "", setValue: handleChange, close: () => updateOpened(false) })
							: (
								<ColorPickerComponent
									value={ resolvedValue }
									initialValue={ initialValue }
									onChange={ handleChange }
									onFocus={ onFocus }
									{ ...props }
								/>
							) }
					</Popover.Dropdown>
				</Popover>
				{ children && children }
			</Group>
			{ resolvedError && <Input.Error>{ resolvedError }</Input.Error> }
		</InputWrapper>
	)
}
