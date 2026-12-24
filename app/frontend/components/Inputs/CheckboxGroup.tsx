import {
	Checkbox as MantineCheckbox,
	Group,
	type CheckboxGroupProps as MantineCheckboxGroupProps,
} from "@mantine/core"
import React from "react"

import { useFormField, useFormFieldError, useIsFormBound } from "@/components/Form"

import { InputWrapper } from "./InputWrapper"

import { type BaseInputProps } from "."

export interface CheckboxGroupOption {
	value: string
	label: React.ReactNode
	disabled?: boolean
	description?: React.ReactNode
}

export interface CheckboxGroupProps
	extends Omit<MantineCheckboxGroupProps, "children">, Omit<BaseInputProps, "disableAutofill"> {
	options: CheckboxGroupOption[]
}

function checkboxGroupValueFromField(value: unknown): string[] {
	if(Array.isArray(value)) return value.map(String)

	return []
}

export function CheckboxGroup({
	name,
	options,
	wrapper,
	value,
	defaultValue,
	onChange,
	error,
	...props
}: CheckboxGroupProps) {
	const isFormBound = useIsFormBound(name)
	const fieldError = useFormFieldError(name)
	const defaultSeed = isFormBound && value === undefined ? (defaultValue ?? []) : undefined
	const [fieldValue, setFieldValue] = useFormField(name, defaultSeed)
	const resolvedValue = value !== undefined
		? value
		: isFormBound
			? checkboxGroupValueFromField(fieldValue)
			: undefined

	return (
		<InputWrapper wrapper={ wrapper }>
			<MantineCheckbox.Group
				{ ...(resolvedValue !== undefined ? { value: resolvedValue } : { defaultValue }) }
				onChange={ (nextValue) => {
					setFieldValue(nextValue)
					onChange?.(nextValue)
				} }
				error={ error ?? fieldError }
				{ ...props }
			>
				<Group gap="lg" mt="xs">
					{ options.map(option => (
						<MantineCheckbox
							key={ option.value }
							value={ option.value }
							label={ option.label }
							description={ option.description }
							disabled={ option.disabled }
						/>
					)) }
				</Group>
			</MantineCheckbox.Group>
		</InputWrapper>
	)
}
