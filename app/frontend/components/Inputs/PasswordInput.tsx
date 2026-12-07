import { PasswordInput as MantinePasswordInput, type PasswordInputProps as MantinePasswordInputProps } from "@mantine/core"
import React from "react"

import { useFormField, useFormFieldError, useIsFormBound } from "@/components/Form"

import { InputWrapper } from "./InputWrapper"
import { Label } from "./Label"

import { type BaseInputProps } from "."

export interface PasswordInputProps
	extends
	MantinePasswordInputProps,
	Omit<BaseInputProps, "disableAutofill"> {
	ref?: React.Ref<HTMLInputElement>
}

export function PasswordInput({
	label,
	name,
	required = false,
	id,
	wrapper,
	wrapperProps,
	value,
	defaultValue,
	onChange,
	error,
	ref,
	...props
}: PasswordInputProps) {
	const isFormBound = useIsFormBound(name)
	const fieldError = useFormFieldError(name)
	const defaultSeed = isFormBound && value === undefined && defaultValue !== undefined
		? String(defaultValue)
		: undefined
	const [fieldValue, setFieldValue] = useFormField(name, defaultSeed)
	const inputId = id || name

	const resolvedValue = value !== undefined
		? value
		: isFormBound
			? (fieldValue === null || fieldValue === undefined ? "" : String(fieldValue))
			: undefined

	return (
		<InputWrapper wrapper={ wrapper } wrapperProps={ wrapperProps }>
			{ label && <Label required={ required } htmlFor={ inputId }>
				{ label }
			</Label> }
			<MantinePasswordInput
				id={ inputId }
				name={ name }
				{ ...(resolvedValue !== undefined ? { value: resolvedValue } : { defaultValue }) }
				onChange={ (event) => {
					setFieldValue(event.currentTarget.value)
					onChange?.(event)
				} }
				required={ required }
				error={ error ?? fieldError }
				ref={ ref }
				{ ...props }
			/>
		</InputWrapper>
	)
}
