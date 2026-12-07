import { Checkbox as MantineCheckbox, type CheckboxProps as MantineCheckboxProps } from "@mantine/core"
import React from "react"

import { useFormField, useFormFieldError, useIsFormBound } from "@/components/Form"

import { InputWrapper } from "./InputWrapper"

import { withInjectedProps, type BaseInputProps } from "."

export interface CheckboxProps extends MantineCheckboxProps, BaseInputProps {
	ref?: React.Ref<HTMLInputElement>
}

export function Checkbox({
	id,
	name,
	wrapper,
	wrapperProps,
	disableAutofill = true,
	checked,
	defaultChecked,
	onChange,
	error,
	ref,
	...props
}: CheckboxProps) {
	const isFormBound = useIsFormBound(name)
	const fieldError = useFormFieldError(name)
	const defaultSeed = isFormBound && checked === undefined ? Boolean(defaultChecked) : undefined
	const [fieldValue, setFieldValue] = useFormField(name, defaultSeed)
	const inputId = id ?? name
	const resolvedChecked = checked !== undefined
		? checked
		: isFormBound
			? (fieldValue === true || fieldValue === "true")
			: undefined

	return (
		<InputWrapper wrapper={ wrapper } wrapperProps={ wrapperProps }>
			<MantineCheckbox
				ref={ ref }
				id={ inputId }
				name={ name }
				checked={ resolvedChecked }
				defaultChecked={ resolvedChecked === undefined ? defaultChecked : undefined }
				onChange={ (event) => {
					setFieldValue(event.currentTarget.checked)
					onChange?.(event)
				} }
				error={ error ?? fieldError }
				{ ...withInjectedProps(props, {
					disableAutofill,
				}) }
			/>
		</InputWrapper>
	)
}

export namespace Checkbox {
	export const Group = MantineCheckbox.Group
}
