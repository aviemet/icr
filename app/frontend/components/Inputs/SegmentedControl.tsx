import {
	Input,
	SegmentedControl as MantineSegmentedControl,
	type SegmentedControlProps as MantineSegmentedControlProps,
	type SegmentedControlItem,
} from "@mantine/core"
import React from "react"

import { useFormField, useFormFieldError, useIsFormBound } from "@/components/Form"

import { InputWrapper } from "./InputWrapper"
import { Label } from "./Label"

import { type BaseInputProps } from "."

export interface SegmentedControlProps
	extends
	Omit<MantineSegmentedControlProps, "data">,
	Omit<BaseInputProps, "disableAutofill"> {
	ref?: React.Ref<HTMLDivElement>
	label?: string
	labelPosition?: "start" | "end"
	name?: string
	options: SegmentedControlItem[]
	id?: string
	required?: boolean
	error?: string
}

export function SegmentedControl({
	label,
	labelPosition = "start",
	options,
	name,
	id,
	value,
	defaultValue,
	required,
	onChange,
	wrapper,
	error,
	ref,
	color,
	...props
}: SegmentedControlProps) {
	const isFormBound = useIsFormBound(name)
	const fieldError = useFormFieldError(name)
	const defaultSeed = isFormBound && value === undefined && defaultValue !== undefined
		? defaultValue
		: undefined
	const [fieldValue, setFieldValue] = useFormField(name, defaultSeed)
	const inputId = id || name
	const resolvedValue = value !== undefined
		? value
		: isFormBound
			? (typeof fieldValue === "string" ? fieldValue : "")
			: undefined
	const resolvedError = error ?? fieldError

	return (
		<InputWrapper wrapper={ wrapper }>
			{ label && labelPosition === "start" &&
				<Label required={ required } htmlFor={ inputId }>{ label }</Label>
			}
			<MantineSegmentedControl
				ref={ ref }
				name={ name }
				{ ...(resolvedValue !== undefined ? { value: resolvedValue } : { defaultValue }) }
				onChange={ (nextValue) => {
					setFieldValue(nextValue)
					onChange?.(nextValue)
				} }
				data={ options }
				color={ color }
				{ ...props }
			/>
			{ label && labelPosition === "end" &&
				<Label required={ required } htmlFor={ inputId }>{ label }</Label>
			}
			{ resolvedError && <Input.Error>{ resolvedError }</Input.Error> }
		</InputWrapper>
	)
}
