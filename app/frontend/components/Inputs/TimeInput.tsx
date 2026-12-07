import {
	TimePicker,
	type TimePickerProps as MantineTimePickerProps,
} from "@mantine/dates"
import dayjs from "dayjs"
import React from "react"

import { useFormField, useFormFieldError, useIsFormBound } from "@/components/Form"
import { ClockIcon } from "@/components/Icons"

import { InputWrapper } from "./InputWrapper"
import { Label } from "./Label"

import { type BaseInputProps } from "."

function normalizeTimeValue(value: unknown): string | undefined {
	if(value === null || value === undefined) return undefined
	if(typeof value === "string") {
		if(/^\d{1,2}:\d{2}(:\d{2})?$/.test(value)) return value
		return dayjs(value).isValid() ? dayjs(value).format("HH:mm") : value
	}
	if(typeof value === "object" && value instanceof Date) return dayjs(value).format("HH:mm")
	return undefined
}

export interface TimeInputProps
	extends
	Omit<BaseInputProps, "disableAutofill">,
	MantineTimePickerProps {
	ref?: React.Ref<HTMLDivElement>
	name?: string
	id?: string
}

export function TimeInput({
	label,
	id,
	name,
	wrapper,
	wrapperProps,
	format = "12h",
	required = false,
	value,
	defaultValue,
	onChange,
	withDropdown = true,
	minutesStep = 5,
	popoverProps,
	error,
	ref,
	...props
}: TimeInputProps) {
	const isFormBound = useIsFormBound(name)
	const fieldError = useFormFieldError(name)
	const defaultSeed = isFormBound && value === undefined && defaultValue !== undefined
		? (normalizeTimeValue(defaultValue) ?? defaultValue)
		: undefined
	const [fieldValue, setFieldValue] = useFormField(name, defaultSeed)
	const inputId = id || name
	const pickerValue = value !== undefined
		? (normalizeTimeValue(value) ?? "")
		: isFormBound
			? (normalizeTimeValue(fieldValue) ?? "")
			: undefined

	return (
		<InputWrapper wrapper={ wrapper } wrapperProps={ wrapperProps }>
			{ label && <Label required={ required } htmlFor={ inputId }>
				{ label }
			</Label> }
			<TimePicker
				ref={ ref }
				id={ inputId }
				name={ name }
				{ ...(pickerValue !== undefined ? { value: pickerValue } : { defaultValue }) }
				onChange={ (nextValue) => {
					setFieldValue(nextValue)
					onChange?.(nextValue)
				} }
				withDropdown={ withDropdown }
				format={ format }
				minutesStep={ minutesStep }
				required={ required }
				leftSection={ <ClockIcon /> }
				leftSectionPointerEvents="none"
				error={ error ?? fieldError }
				popoverProps={ { withinPortal: false, ...popoverProps } }
				{ ...props }
			/>
		</InputWrapper>
	)
}
