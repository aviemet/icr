import { Radio as MantineRadio, type RadioGroupProps as MantineRadioGroupProps } from "@mantine/core"
import React from "react"

import { Group, Stack } from "@/components"
import { useFormField, useFormFieldError, useIsFormBound } from "@/components/Form"

import { InputWrapper } from "./InputWrapper"
import { Label } from "./Label"

import { type BaseInputProps } from "."

export interface RadioGroupOption {
	value: string
	label: string
	description?: string
}

export interface RadioGroupProps
	extends
	Omit<MantineRadioGroupProps, "children" | "onChange" | "value" | "defaultValue">,
	Omit<BaseInputProps, "disableAutofill"> {
	ref?: React.Ref<HTMLDivElement>
	label?: string
	name: string
	options: RadioGroupOption[]
	id?: string
	value?: string | null
	defaultValue?: string | null
	onChange?: (value: string) => void
}

function radioValueFromField(value: unknown): string | null {
	if(value === undefined || value === null || value === "") return null

	return String(value)
}

export function RadioGroup({
	label,
	name,
	options,
	id,
	required,
	value,
	defaultValue,
	onChange,
	wrapper,
	wrapperProps,
	error,
	ref,
	...props
}: RadioGroupProps) {
	const isFormBound = useIsFormBound(name)
	const fieldError = useFormFieldError(name)
	const defaultSeed = isFormBound && value === undefined && defaultValue !== undefined
		? defaultValue
		: undefined
	const [fieldValue, setFieldValue] = useFormField(name, defaultSeed)
	const inputId = id || name
	const resolvedValue = value !== undefined
		? radioValueFromField(value)
		: isFormBound
			? radioValueFromField(fieldValue)
			: undefined
	const hasDescriptions = options.some(option => Boolean(option.description))
	const OptionsLayout = hasDescriptions ? Stack : Group

	return (
		<InputWrapper wrapper={ wrapper } wrapperProps={ wrapperProps }>
			{ label && <Label required={ required } htmlFor={ inputId }>
				{ label }
			</Label> }
			<MantineRadio.Group
				ref={ ref }
				id={ inputId }
				name={ name }
				{ ...(resolvedValue !== undefined ? { value: resolvedValue } : { defaultValue: defaultValue ?? undefined }) }
				required={ required }
				error={ error ?? fieldError }
				onChange={ (nextValue) => {
					setFieldValue(nextValue)
					onChange?.(nextValue)
				} }
				{ ...props }
			>
				<OptionsLayout mt="xs" gap={ hasDescriptions ? "md" : undefined }>
					{ options.map((option) => (
						<MantineRadio
							key={ option.value }
							value={ option.value }
							label={ option.label }
							description={ option.description }
						/>
					)) }
				</OptionsLayout>
			</MantineRadio.Group>
		</InputWrapper>
	)
}
