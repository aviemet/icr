import { TagsInput as MantineTagsInput, type TagsInputProps as MantineTagsInputProps } from "@mantine/core"

import { useFormField, useFormFieldError } from "@/components/Form"

import { InputWrapper } from "./InputWrapper"
import { Label } from "./Label"

import { withInjectedProps, type BaseInputProps } from "."

export interface TagsInputProps extends Omit<MantineTagsInputProps, "name" | "value" | "defaultValue">, BaseInputProps {
	name: string
}

/** Form-bound list of free-text values. */
export function TagsInput({
	label,
	required,
	id,
	name,
	wrapper,
	onChange,
	disableAutofill = true,
	error,
	...props
}: TagsInputProps) {
	const fieldError = useFormFieldError(name)
	const [fieldValue, setFieldValue] = useFormField(name, [])
	const inputId = id || name

	return (
		<InputWrapper wrapper={ wrapper }>
			{ label && <Label required={ required } htmlFor={ inputId }>{ label }</Label> }
			<MantineTagsInput
				id={ inputId }
				value={ Array.isArray(fieldValue) ? fieldValue.map(String) : [] }
				error={ error ?? fieldError }
				onChange={ (nextValue) => {
					setFieldValue(nextValue)
					onChange?.(nextValue)
				} }
				{ ...withInjectedProps(props, { disableAutofill }) }
			/>
		</InputWrapper>
	)
}
