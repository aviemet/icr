import { Autocomplete, type AutocompleteProps as MantineAutocompleteProps } from "@mantine/core"
import React from "react"

import { useFormField, useFormFieldError, useIsFormBound } from "@/components/Form"

import { InputWrapper } from "./InputWrapper"

import { withInjectedProps, type BaseInputProps } from "."

export interface AutocompleteProps extends MantineAutocompleteProps, BaseInputProps {
	ref?: React.Ref<HTMLInputElement>
}

export function AutocompleteInput({
	id,
	name,
	wrapper,
	wrapperProps,
	disableAutofill = true,
	value,
	defaultValue,
	onChange,
	error,
	ref,
	...props
}: AutocompleteProps) {
	const isFormBound = useIsFormBound(name)
	const fieldError = useFormFieldError(name)
	const defaultSeed = isFormBound && value === undefined && defaultValue !== undefined
		? String(defaultValue)
		: undefined
	const [fieldValue, setFieldValue] = useFormField(name, defaultSeed)
	const inputId = id ?? name

	const resolvedValue = value !== undefined
		? value
		: isFormBound
			? (fieldValue === null || fieldValue === undefined ? "" : String(fieldValue))
			: undefined

	return (
		<InputWrapper wrapper={ wrapper } wrapperProps={ wrapperProps }>
			<Autocomplete
				ref={ ref }
				id={ inputId }
				name={ name }
				{ ...(resolvedValue !== undefined ? { value: resolvedValue } : { defaultValue }) }
				onChange={ (nextValue) => {
					setFieldValue(nextValue)
					onChange?.(nextValue)
				} }
				error={ error ?? fieldError }
				wrapperProps={ wrapper ? undefined : wrapperProps }
				{ ...withInjectedProps(props, {
					disableAutofill,
				}) }
			/>
		</InputWrapper>
	)
}
