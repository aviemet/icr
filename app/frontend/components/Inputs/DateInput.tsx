import {
	DatePickerInput,
	type DatePickerInputProps,
} from "@mantine/dates"
import dayjs from "dayjs"
import React, { useEffect, useState } from "react"

import { useFormField, useFormFieldError } from "@/components/Form"
import { CalendarIcon } from "@/components/Icons"
import { isUnset } from "@/lib"
import { isDate } from "@/lib/dates"

import { InputWrapper } from "./InputWrapper"
import { Label } from "./Label"

import { type DateInputValue, type BaseInputProps } from "."

export interface DateInputProps
	extends
	Omit<DatePickerInputProps, "onChange" | "value">,
	Omit<BaseInputProps, "disableAutofill"> {
	ref?: React.Ref<HTMLButtonElement>
	name?: string
	id?: string
	value?: DateInputValue
	error?: string | string[]
	onChange?: (date: DateInputValue) => void
}

function toLocalDateInputValue(value: unknown, valueFormat: string): DateInputValue {
	if(isUnset(value)) return undefined
	if(isDate(value)) return dayjs(value).format(valueFormat)
	if(Array.isArray(value)) {
		return value.map((entry) => {
			if(isDate(entry)) return dayjs(entry).format(valueFormat)
			if(typeof entry === "string") return entry
			return ""
		})
	}
	if(typeof value === "string") return value
	return undefined
}

export function DateInput({
	label,
	id,
	name,
	type = "default",
	valueFormat = "L",
	required,
	wrapper,
	wrapperProps,
	value,
	onChange,
	error,
	ref,
	...props
}: DateInputProps) {
	const fieldError = useFormFieldError(name)
	const [fieldValue, setFieldValue] = useFormField(name)
	const inputId = id || name
	const resolvedValue = value !== undefined ? value : fieldValue

	const [localValue, setLocalValue] = useState<DateInputValue>(() => (
		toLocalDateInputValue(resolvedValue, valueFormat)
	))
	const [trackedValue, setTrackedValue] = useState(resolvedValue)
	const [trackedFormat, setTrackedFormat] = useState(valueFormat)
	const [datePickerType, setDatePickerType] = useState(type)

	if(resolvedValue !== trackedValue || valueFormat !== trackedFormat) {
		setTrackedValue(resolvedValue)
		setTrackedFormat(valueFormat)
		setLocalValue(toLocalDateInputValue(resolvedValue, valueFormat))
	}

	const handleChange = (changeValue: DateInputValue | undefined) => {
		setLocalValue(changeValue)
		setFieldValue(changeValue ?? "")
		onChange?.(changeValue)
	}

	useEffect(() => {
		if(datePickerType === type) return

		const nextType = type
		queueMicrotask(() => {
			if(nextType === "range") {
				if(Array.isArray(localValue)) {
					if(localValue.length !== 2) {
						setLocalValue([localValue[0], ""])
					}
				} else if(localValue) {
					setLocalValue([localValue, ""])
				} else {
					setLocalValue(undefined)
				}
			} else {
				setLocalValue(Array.isArray(localValue) ? localValue[0] : undefined)
			}
			setDatePickerType(nextType)
		})
	}, [type, datePickerType, localValue])

	return (
		<InputWrapper wrapper={ wrapper } wrapperProps={ wrapperProps }>
			{ label && <Label required={ required } htmlFor={ inputId }>
				{ label }
			</Label> }
			<DatePickerInput
				ref={ ref }
				id={ inputId }
				name={ name }
				value={ localValue as DatePickerInputProps["value"] }
				type={ datePickerType }
				onChange={ handleChange }
				valueFormat={ valueFormat }
				leftSection={ <CalendarIcon /> }
				leftSectionPointerEvents="none"
				clearable
				required={ required }
				error={ error ?? fieldError }
				{ ...props }
			/>
		</InputWrapper>
	)
}
