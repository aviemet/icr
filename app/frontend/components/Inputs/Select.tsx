import { router } from "@inertiajs/react"
import {
	Select as MantineSelect,
	type ComboboxData,
	type SelectProps,
} from "@mantine/core"
import React from "react"

import { useFormField, useFormFieldError, useIsFormBound } from "@/components/Form"
import { coerceArray } from "@/lib"

import { InputWrapper } from "./InputWrapper"
import { Label } from "./Label"

import { withInjectedProps, type BaseInputProps } from "."

export interface SelectInputProps extends Omit<SelectProps, "data">, BaseInputProps {
	ref?: React.Ref<HTMLInputElement>
	options?: ComboboxData
	fetchOnOpen?: string
}

function selectValueFromField(value: unknown): string | null {
	if(value === undefined || value === null || value === "") return null

	return String(value)
}

export function Select({
	options = [],
	label,
	required,
	id,
	name,
	maxDropdownHeight = 400,
	fetchOnOpen,
	onDropdownOpen,
	onChange,
	value,
	defaultValue,
	wrapper,
	wrapperProps,
	disableAutofill = true,
	error,
	ref,
	...props
}: SelectInputProps) {
	const isFormBound = useIsFormBound(name)
	const fieldError = useFormFieldError(name)
	const defaultSeed = isFormBound && value === undefined && defaultValue !== undefined
		? defaultValue
		: undefined
	const [fieldValue, setFieldValue] = useFormField(name, defaultSeed)
	const inputId = id || name
	const resolvedValue = value !== undefined
		? selectValueFromField(value)
		: isFormBound
			? selectValueFromField(fieldValue)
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
			<MantineSelect
				ref={ ref }
				// Add "search" suffix to prevent password managers trying to autofill dropdowns
				id={ `${inputId}-search` }
				autoComplete="off"
				data={ options }
				required={ required }
				{ ...(resolvedValue !== undefined ? { value: resolvedValue } : { defaultValue }) }
				error={ error ?? fieldError }
				maxDropdownHeight={ maxDropdownHeight }
				onDropdownOpen={ handleDropdownOpen }
				nothingFoundMessage="No Results"
				onChange={ (nextValue, option) => {
					setFieldValue(nextValue)
					onChange?.(nextValue, option)
				} }
				{ ...withInjectedProps(props, {
					disableAutofill,
				}) }
			/>
		</InputWrapper>
	)
}
