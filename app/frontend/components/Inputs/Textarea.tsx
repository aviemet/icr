import {
	Textarea as MantineTextarea,
	type TextareaProps as MantineTextareaProps,
} from "@mantine/core"
import React from "react"

import { useFormField, useFormFieldError, useIsFormBound } from "@/components/Form"

import { InputWrapper } from "./InputWrapper"
import { Label } from "./Label"

import { withInjectedProps, type BaseInputProps } from "."

export interface TextareaProps extends MantineTextareaProps, BaseInputProps {
	ref?: React.Ref<HTMLTextAreaElement>
}

export function Textarea({
	label,
	name,
	required = false,
	id,
	wrapper,
	wrapperProps,
	disableAutofill = true,
	value,
	defaultValue,
	onChange,
	error,
	ref,
	...props
}: TextareaProps) {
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
			<MantineTextarea
				ref={ ref }
				id={ inputId }
				name={ name }
				{ ...(resolvedValue !== undefined ? { value: resolvedValue } : { defaultValue }) }
				onChange={ (event) => {
					setFieldValue(event.currentTarget.value)
					onChange?.(event)
				} }
				required={ required }
				error={ error ?? fieldError }
				{ ...withInjectedProps(props, {
					disableAutofill,
				}) }
			/>
		</InputWrapper>
	)
}
