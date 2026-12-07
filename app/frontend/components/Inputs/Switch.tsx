import {
	Switch as MantineSwitch,
	type SwitchProps as MantineSwitchProps,
} from "@mantine/core"
import clsx from "clsx"
import React from "react"

import { useFormField, useFormFieldError, useIsFormBound } from "@/components/Form"

import { InputWrapper } from "./InputWrapper"
import * as classes from "./Switch.css"

import { type BaseInputProps } from "."

export interface SwitchProps extends MantineSwitchProps, Omit<BaseInputProps, "disableAutofill"> {
	ref?: React.Ref<HTMLInputElement>
}

export function Switch({
	id,
	name,
	style,
	wrapper,
	wrapperProps,
	error,
	className,
	checked,
	defaultChecked,
	onChange,
	ref,
	...props
}: SwitchProps) {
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
			<MantineSwitch
				ref={ ref }
				id={ inputId }
				name={ name }
				checked={ resolvedChecked }
				defaultChecked={ resolvedChecked === undefined ? defaultChecked : undefined }
				onChange={ (event) => {
					setFieldValue(event.currentTarget.checked)
					onChange?.(event)
				} }
				required={ props.required }
				error={ error ?? fieldError }
				className={ clsx(classes.root, className) }
				style={ [{ paddingBlock: 14 }, style] }
				{ ...props }
			/>
		</InputWrapper>
	)
}
