import {
	NumberInput as MantineNumberInput,
	type NumberInputProps as MantineNumberInputProps,
} from "@mantine/core"
import React from "react"

import { useFormField, useFormFieldError, useIsFormBound } from "@/components/Form"

import { InputWrapper } from "./InputWrapper"
import { Label } from "./Label"

import { withInjectedProps, type BaseInputProps } from "."

export interface NumberInputProps extends MantineNumberInputProps, BaseInputProps {
	ref?: React.Ref<HTMLInputElement>
}

function numberInputValue(value: unknown): number | "" {
	if(value === null || value === undefined || value === "") return ""
	if(typeof value === "number") return Number.isFinite(value) ? value : ""

	const parsed = Number(value)
	return Number.isFinite(parsed) ? parsed : ""
}

function normalizeCommittedNumber(nextValue: string | number): number | "" {
	if(typeof nextValue === "number") {
		return Number.isFinite(nextValue) ? nextValue : ""
	}
	if(nextValue.trim() === "") return ""
	const parsed = Number(nextValue)
	return Number.isFinite(parsed) ? parsed : ""
}

export function NumberInput({
	label,
	name,
	required = false,
	value,
	defaultValue,
	onChange,
	id,
	wrapper,
	wrapperProps,
	disableAutofill = true,
	error,
	ref,
	...props
}: NumberInputProps) {
	const isFormBound = useIsFormBound(name)
	const fieldError = useFormFieldError(name)
	const defaultSeed = isFormBound && value === undefined && defaultValue !== undefined
		? normalizeCommittedNumber(defaultValue)
		: undefined
	const [fieldValue, setFieldValue] = useFormField(name, defaultSeed)
	const inputId = id || name
	const resolvedValue = value !== undefined
		? value
		: isFormBound
			? numberInputValue(fieldValue)
			: undefined

	return (
		<InputWrapper wrapper={ wrapper } wrapperProps={ wrapperProps }>
			{ label && <Label required={ required } htmlFor={ inputId }>
				{ label }
			</Label> }
			<MantineNumberInput
				ref={ ref }
				id={ inputId }
				name={ name }
				{ ...(resolvedValue !== undefined ? { value: resolvedValue } : { defaultValue }) }
				required={ required }
				error={ error ?? fieldError }
				onChange={ (nextValue) => {
					setFieldValue(normalizeCommittedNumber(nextValue))
					onChange?.(nextValue)
				} }
				{ ...withInjectedProps(props, {
					disableAutofill,
				}) }
			/>
		</InputWrapper>
	)
}
