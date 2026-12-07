import { Input } from "@mantine/core"
import React from "react"

import { useFormField, useFormFieldError } from "@/components/Form"

import { InputWrapper } from "./InputWrapper"
import { Label } from "./Label"

import { type BaseInputProps } from "."

export interface FileInputProps extends Omit<BaseInputProps, "disableAutofill"> {
	ref?: React.Ref<HTMLInputElement>
	label?: string
	id?: string
	accept?: string
	error?: string
	onChange?: (file: File | null) => void
}

export function FileInput({
	label,
	name,
	required = false,
	id,
	accept,
	wrapper,
	error,
	onChange,
	ref,
}: FileInputProps) {
	const fieldError = useFormFieldError(name)
	const [, setFieldValue] = useFormField(name, null)
	const inputId = id || name

	return (
		<InputWrapper wrapper={ wrapper }>
			{ label && <Label required={ required } htmlFor={ inputId }>
				{ label }
			</Label> }
			<Input
				ref={ ref }
				component="input"
				type="file"
				id={ inputId }
				name={ name }
				accept={ accept }
				required={ required }
				error={ error ?? fieldError }
				onChange={ (event: React.ChangeEvent<HTMLInputElement>) => {
					const selectedFile = event.currentTarget.files?.[0] ?? null
					setFieldValue(selectedFile)
					onChange?.(selectedFile)
				} }
			/>
		</InputWrapper>
	)
}
