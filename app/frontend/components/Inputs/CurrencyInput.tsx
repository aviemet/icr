import {
	NumberInput as MantineNumberInput,
} from "@mantine/core"
import React from "react"
import { useTranslation } from "react-i18next"

import { useFormField, useFormFieldError, useIsFormBound } from "@/components/Form"
import { currencyInputFormat } from "@/lib/formatters"
import { isMoney } from "@/types"

import { InputWrapper } from "./InputWrapper"
import { Label } from "./Label"
import { type NumberInputProps } from "./NumberInput"

import { withInjectedProps, type BaseInputProps } from "."

export interface CurrencyInputProps extends NumberInputProps, BaseInputProps {
	ref?: React.Ref<HTMLInputElement>
	symbol?: string | React.ReactNode
	currency?: string
	locale?: string
}

function toFloat(value: unknown): number | undefined {
	if(value === null || value === undefined || value === "") return undefined
	if(typeof value === "number") return Number.isFinite(value) ? value : undefined
	if(isMoney(value)) return Number.isFinite(value.amount) ? value.amount : undefined

	const parsed = Number(value)
	return Number.isFinite(parsed) ? parsed : undefined
}

function moneyCurrency(value: unknown): string | undefined {
	return isMoney(value) ? value.currency_iso : undefined
}

function commitFloat(value: number, decimalScale: number) {
	const factor = 10 ** decimalScale
	return Math.round(value * factor) / factor
}

export function CurrencyInput({
	symbol,
	currency,
	locale,
	label,
	name,
	required = false,
	value,
	defaultValue,
	onChange,
	id,
	wrapper,
	wrapperProps,
	disableAutofill = true,
	error,
	ref,
	leftSection,
	thousandSeparator,
	decimalSeparator,
	allowedDecimalSeparators,
	decimalScale,
	...props
}: CurrencyInputProps) {
	const { i18n } = useTranslation()
	const isFormBound = useIsFormBound(name)
	const fieldError = useFormFieldError(name)
	const defaultSeed = isFormBound && value === undefined && defaultValue !== undefined
		? (toFloat(defaultValue) ?? "")
		: undefined
	const [fieldValue, setFieldValue] = useFormField(name, defaultSeed)
	const resolvedCurrency = currency
		?? moneyCurrency(value)
		?? moneyCurrency(fieldValue)
		?? "USD"
	const resolvedLocale = locale ?? i18n.resolvedLanguage ?? i18n.language ?? "en-US"
	const format = currencyInputFormat(resolvedLocale, resolvedCurrency)
	const resolvedDecimalScale = decimalScale ?? format.decimalScale
	const resolvedThousandSeparator = thousandSeparator ?? format.thousandSeparator
	const resolvedDecimalSeparator = decimalSeparator ?? format.decimalSeparator
	const resolvedAllowedDecimalSeparators = allowedDecimalSeparators ?? (
		resolvedDecimalSeparator === "."
			? [resolvedDecimalSeparator]
			: [resolvedDecimalSeparator, "."]
	)

	const inputId = id || name
	const resolvedValue: string | number | undefined = value !== undefined
		? (toFloat(value) ?? "")
		: isFormBound
			? (toFloat(fieldValue) ?? "")
			: undefined

	const commitValue = (nextValue: string | number) => {
		if(typeof nextValue === "number") {
			const committed = commitFloat(nextValue, resolvedDecimalScale)
			setFieldValue(committed)
			onChange?.(committed)
			return
		}

		if(nextValue === "") {
			setFieldValue("")
			onChange?.("")
		}
	}

	return (
		<InputWrapper wrapper={ wrapper } wrapperProps={ wrapperProps }>
			{ label && <Label required={ required } htmlFor={ inputId }>
				{ label }
			</Label> }
			<MantineNumberInput
				ref={ ref }
				id={ inputId }
				name={ name }
				{ ...(resolvedValue !== undefined ? { value: resolvedValue } : { defaultValue }) }
				required={ required }
				error={ error ?? fieldError }
				leftSection={ leftSection ?? symbol ?? format.currencySymbol }
				hideControls
				thousandSeparator={ resolvedThousandSeparator }
				decimalSeparator={ resolvedDecimalSeparator }
				allowedDecimalSeparators={ resolvedAllowedDecimalSeparators }
				decimalScale={ resolvedDecimalScale }
				thousandsGroupStyle="thousand"
				onChange={ (nextValue) => {
					commitValue(nextValue ?? "")
				} }
				{ ...withInjectedProps(props, {
					disableAutofill,
				}) }
			/>
		</InputWrapper>
	)
}
