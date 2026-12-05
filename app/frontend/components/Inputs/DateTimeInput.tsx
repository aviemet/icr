import { DateTimePicker, DateTimePickerProps } from "@mantine/dates"
import dayjs from "dayjs"
import React from "react"

import { useFormField, useFormFieldError } from "@/components/Form"
import { isUnset } from "@/lib"

import { InputWrapper } from "./InputWrapper"
import { Label } from "./Label"
import { CalendarIcon } from "../Icons"

import { type BaseInputProps } from "."

export interface DateTimeProps
	extends
	DateTimePickerProps,
	Omit<BaseInputProps, "disableAutofill"> {
	ref?: React.Ref<HTMLButtonElement>
	name?: string
	id?: string
	value?: string | Date
	onChange?: (value: string | null) => void
	error?: string | string[]
}

function toPickerValue(value: unknown) {
	if(isUnset(value)) return null
	if(typeof value === "string" || value instanceof Date) {
		return dayjs(value).toISOString()
	}
	return null
}

function toFormValue(value: string | Date | null) {
	if(value === null || value === "") return ""
	return dayjs(value).toISOString()
}

export function DateTimeInput({
	label,
	id,
	name,
	required,
	value,
	radius = "xs",
	valueFormat = "L LT",
	wrapper,
	wrapperProps,
	error,
	onChange,
	ref,
	...props
}: DateTimeProps) {
	const fieldError = useFormFieldError(name)
	const [fieldValue, setFieldValue] = useFormField(name)
	const inputId = id || name
	const resolvedValue = value !== undefined ? value : fieldValue

	return (
		<InputWrapper wrapper={ wrapper } wrapperProps={ wrapperProps }>
			{ label && <Label required={ required } htmlFor={ inputId }>
				{ label }
			</Label> }
			<DateTimePicker
				ref={ ref }
				id={ inputId }
				name={ name }
				value={ toPickerValue(resolvedValue) }
				onChange={ nextValue => {
					const normalized = toFormValue(nextValue)
					setFieldValue(normalized)
					onChange?.(normalized === "" ? null : normalized)
				} }
				radius={ radius }
				valueFormat={ valueFormat }
				leftSection={ <CalendarIcon /> }
				leftSectionPointerEvents="none"
				error={ error ?? fieldError }
				timePickerProps={ {
					withDropdown: true,
					popoverProps: { withinPortal: false },
					format: "12h",
					minutesStep: 5,
				} }
				{ ...props }
			/>
		</InputWrapper>
	)
}
