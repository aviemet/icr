import {
	TextInput as MantineTextInput,
	type TextInputProps as MantineTextInputProps,
} from "@mantine/core"
import React, { useRef } from "react"

import { useFormField, useFormFieldError, useIsFormBound } from "@/components/Form"
import { mergeRefs } from "@/lib/mergeRefs"

import { InputWrapper } from "./InputWrapper"
import { Label } from "./Label"
import { CrossIcon } from "../Icons"

import { withInjectedProps, type BaseInputProps } from "."

export interface TextInputProps extends MantineTextInputProps, BaseInputProps {
	ref?: React.Ref<HTMLInputElement>
	clearable?: boolean
}

export function TextInput({
	name,
	label,
	required = false,
	id,
	wrapper,
	wrapperProps,
	clearable = false,
	value,
	defaultValue,
	onChange,
	readOnly,
	disableAutofill = true,
	error,
	ref,
	...props
}: TextInputProps) {
	const isFormBound = useIsFormBound(name)
	const fieldError = useFormFieldError(name)
	const defaultSeed = isFormBound && value === undefined && defaultValue !== undefined
		? String(defaultValue)
		: undefined
	const [fieldValue, setFieldValue] = useFormField(name, defaultSeed)
	const inputRef = useRef<HTMLInputElement>(null)
	const resolvedRef = mergeRefs([ref, inputRef])

	const resolvedValue = value !== undefined
		? value
		: isFormBound
			? (fieldValue === null || fieldValue === undefined ? "" : String(fieldValue))
			: undefined

	const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
		setFieldValue(event.currentTarget.value)
		onChange?.(event)
	}

	const handleClear = () => {
		setFieldValue("")

		const input = inputRef.current
		if(input === null) return

		const nativeValueSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value")?.set
		if(nativeValueSetter === undefined) {
			input.value = ""
		} else {
			nativeValueSetter.call(input, "")
		}

		input.dispatchEvent(new Event("input", { bubbles: true }))
	}

	const inputId = id || name
	const hasClearableValue = resolvedValue !== undefined
		? resolvedValue !== ""
		: (defaultValue !== "" && defaultValue !== undefined)

	return (
		<InputWrapper wrapper={ wrapper } wrapperProps={ wrapperProps }>
			{ label && <Label required={ required } htmlFor={ inputId }>
				{ label }
			</Label> }
			<MantineTextInput
				ref={ resolvedRef }
				name={ name }
				id={ inputId }
				{ ...(resolvedValue !== undefined ? { value: resolvedValue } : { defaultValue }) }
				onChange={ handleChange }
				required={ required }
				readOnly={ readOnly }
				error={ error ?? fieldError }
				rightSection={
					!readOnly && clearable && hasClearableValue &&
					<CrossIcon onClick={ handleClear } />
				}
				{ ...withInjectedProps(props, {
					disableAutofill,
				}) }
			/>
		</InputWrapper>
	)
}
