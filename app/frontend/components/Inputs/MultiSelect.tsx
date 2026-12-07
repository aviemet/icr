import { router } from "@inertiajs/react"
import {
	MultiSelect as MantineMultiSelect,
	type ComboboxData,
	type MultiSelectProps as MantineMultiSelectInputProps,
} from "@mantine/core"
import React from "react"

import { useFormField, useFormFieldError, useIsFormBound } from "@/components/Form"
import { coerceArray } from "@/lib"

import { InputWrapper } from "./InputWrapper"
import { Label } from "./Label"

import { withInjectedProps, type BaseInputProps } from "."

export interface MultiSelectInputProps extends Omit<MantineMultiSelectInputProps, "data">, BaseInputProps {
	ref?: React.Ref<HTMLInputElement>
	options?: ComboboxData
	fetchOnOpen?: string
}

function multiSelectValueFromField(value: unknown): string[] {
	if(value === undefined || value === null || value === "") return []
	if(Array.isArray(value)) return value.map(String)

	return [String(value)]
}

export function MultiSelect({
	options = [],
	label,
	required,
	id,
	name,
	maxDropdownHeight = 400,
	wrapper,
	wrapperProps,
	fetchOnOpen,
	onDropdownOpen,
	onChange,
	value,
	defaultValue,
	disableAutofill = true,
	error,
	ref,
	...props
}: MultiSelectInputProps) {
	const isFormBound = useIsFormBound(name)
	const fieldError = useFormFieldError(name)
	const defaultSeed = isFormBound && value === undefined ? (defaultValue ?? []) : undefined
	const [fieldValue, setFieldValue] = useFormField(name, defaultSeed)
	const inputId = id || name
	const resolvedValue = value !== undefined
		? value
		: isFormBound
			? multiSelectValueFromField(fieldValue)
			: undefined

	const handleDropdownOpen = () => {
		if(fetchOnOpen) {
			router.reload({ only: coerceArray(fetchOnOpen) })
		}

		onDropdownOpen?.()
	}

	return (
		<InputWrapper wrapper={ wrapper } wrapperProps={ wrapperProps }>
			{ label && <Label required={ required } htmlFor={ `${inputId}-search` }>
				{ label }
			</Label> }
			<MantineMultiSelect
				ref={ ref }
				id={ `${inputId}-search` }
				autoComplete="off"
				data={ options }
				required={ required }
				{ ...(resolvedValue !== undefined ? { value: resolvedValue } : { defaultValue }) }
				error={ error ?? fieldError }
				maxDropdownHeight={ maxDropdownHeight }
				onDropdownOpen={ handleDropdownOpen }
				nothingFoundMessage="No Results"
				onChange={ (nextValue) => {
					setFieldValue(nextValue)
					onChange?.(nextValue)
				} }
				{ ...withInjectedProps(props, {
					disableAutofill,
				}) }
			/>
		</InputWrapper>
	)
}
