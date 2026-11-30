import { Group, Select as MantineSelect } from "@mantine/core"
import { useState } from "react"
import { useTranslation } from "react-i18next"
import "mantine-flagpack/styles.css"

import { useFormField, useFormFieldError } from "@/components/Form"
import {
	isLanguageOption,
	LANGUAGE_OTHER,
	languageOption,
	languageOptions,
} from "@/lib/languages"

import { InputWrapper } from "./InputWrapper"
import { Label } from "./Label"
import { TextInput } from "./TextInput"

import { withInjectedProps, type BaseInputProps } from "."

export interface LanguageInputProps extends BaseInputProps {
	label?: string
	name?: string
	allowOther?: boolean
	clearable?: boolean
	id?: string
	wrapperProps?: Record<string, unknown>
}

export function LanguageInput({
	label = "Language",
	name = "language",
	allowOther = true,
	clearable = true,
	required,
	id,
	wrapper,
	wrapperProps,
	disableAutofill = true,
}: LanguageInputProps) {
	const { t } = useTranslation()
	const fieldError = useFormFieldError(name)
	const [fieldValue, setFieldValue] = useFormField(name)
	const inputId = id || name
	const stringValue = typeof fieldValue === "string" ? fieldValue : ""
	const knownSelection = isLanguageOption(stringValue)
	const [otherMode, setOtherMode] = useState(
		() => allowOther && stringValue.length > 0 && !knownSelection,
	)
	const selectedOption = knownSelection ? languageOption(stringValue) : undefined
	const SelectedFlag = selectedOption?.Flag

	const selectOptions = [
		...languageOptions.map(option => ({
			value: option.value,
			label: option.label,
		})),
		...(allowOther ? [{ value: LANGUAGE_OTHER, label: "Other" }] : []),
	]

	return (
		<InputWrapper wrapper={ wrapper } wrapperProps={ wrapperProps }>
			{ label && <Label required={ required } htmlFor={ `${inputId}-search` }>
				{ label }
			</Label> }
			<MantineSelect
				id={ `${inputId}-search` }
				autoComplete="off"
				name={ otherMode ? undefined : name }
				data={ selectOptions }
				required={ required && !otherMode }
				value={ otherMode ? LANGUAGE_OTHER : (knownSelection ? stringValue : null) }
				error={ otherMode ? undefined : fieldError }
				searchable
				clearable={ clearable }
				nothingFoundMessage="No Results"
				leftSection={ SelectedFlag ? <SelectedFlag size={ 14 } radius={ 2 } /> : undefined }
				leftSectionPointerEvents="none"
				renderOption={ ({ option }) => {
					if(option.value === LANGUAGE_OTHER) {
						return <span>{ option.label }</span>
					}

					const language = languageOption(option.value)
					const Flag = language?.Flag

					return (
						<Group gap="xs" wrap="nowrap">
							{ Flag ? <Flag size={ 14 } radius={ 2 } /> : null }
							<span>{ option.label }</span>
						</Group>
					)
				} }
				onChange={ (nextValue) => {
					if(allowOther && nextValue === LANGUAGE_OTHER) {
						setOtherMode(true)
						if(knownSelection || stringValue.length === 0) {
							setFieldValue("")
						}
						return
					}

					setOtherMode(false)
					setFieldValue(nextValue ?? "")
				} }
				{ ...withInjectedProps({}, { disableAutofill }) }
			/>
			{ otherMode && (
				<TextInput
					name={ name }
					label={ t("views.common.language.other") }
					required={ required }
				/>
			) }
		</InputWrapper>
	)
}
