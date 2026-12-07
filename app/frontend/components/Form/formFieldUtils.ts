import { type FormDataConvertible } from "@inertiajs/core"
import { toPath } from "es-toolkit/compat"
import { useCallback, useLayoutEffect } from "react"

import { isMoney } from "@/types"

import { useFormFieldContext, type FormState } from "./FormFieldContext"

export function nameToPath(name: string) {
	return toPath(name).join(".")
}

function toFormDataConvertible(value: unknown): FormDataConvertible {
	if(isMoney(value)) {
		return {
			amount: value.amount,
			cents: value.cents,
			currency_iso: value.currency_iso,
		}
	}
	if(
		value === null ||
		value === undefined ||
		typeof value === "string" ||
		typeof value === "number" ||
		typeof value === "boolean" ||
		typeof value === "bigint"
	) {
		return value
	}
	if(value instanceof Date || value instanceof Blob) {
		return value
	}
	if(Array.isArray(value)) {
		return value.map(toFormDataConvertible)
	}
	if(typeof value === "object") {
		const record: Record<string, FormDataConvertible> = {}
		for(const [key, entry] of Object.entries(value)) {
			record[key] = toFormDataConvertible(entry)
		}
		return record
	}
	return undefined
}

export function toFormDataRecord(
	data: Record<string, unknown> | undefined
): Record<string, FormDataConvertible> {
	if(!data) return {}
	const result: Record<string, FormDataConvertible> = {}
	for(const [key, entry] of Object.entries(data)) {
		result[key] = toFormDataConvertible(entry)
	}
	return result
}

function serializeMoneyValue(value: unknown): FormDataConvertible {
	if(isMoney(value)) return value.amount
	if(
		value === null ||
		value === undefined ||
		typeof value === "string" ||
		typeof value === "number" ||
		typeof value === "boolean" ||
		typeof value === "bigint"
	) {
		return value
	}
	if(value instanceof Date || value instanceof Blob) {
		return value
	}
	if(Array.isArray(value)) {
		return value.map(serializeMoneyValue)
	}
	if(typeof value === "object") {
		const record: Record<string, FormDataConvertible> = {}
		for(const [key, entry] of Object.entries(value)) {
			record[key] = serializeMoneyValue(entry)
		}
		return record
	}
	return undefined
}

export function serializeMoney(data: Record<string, unknown>): Record<string, FormDataConvertible> {
	const result: Record<string, FormDataConvertible> = {}
	for(const [key, entry] of Object.entries(data)) {
		result[key] = serializeMoneyValue(entry)
	}
	return result
}

export function toFormFieldConvertible(value: unknown): FormDataConvertible {
	return toFormDataConvertible(value)
}

export function useSlotProps(): FormState | null {
	const context = useFormFieldContext(false)
	return context?.state ?? null
}

export function useIsFormBound(name?: string): boolean {
	const context = useFormFieldContext(false)
	return Boolean(name && context)
}

export function formFieldErrorMessage(
	errors: Record<string, string | string[] | undefined> | undefined,
	name: string,
): string | undefined {
	if(!errors) return undefined

	const normalizedName = nameToPath(name)
	const segments = normalizedName.split(".")
	const candidates: string[] = []

	for(let start = 0; start < segments.length; start++) {
		for(let end = segments.length; end > start; end--) {
			candidates.push(segments.slice(start, end).join("."))
		}
	}

	for(const key of candidates) {
		const value = errors[key]
		if(typeof value === "string" && value.trim() !== "") return value
		if(Array.isArray(value) && typeof value[0] === "string" && value[0].trim() !== "") return value[0]
	}

	return undefined
}

export function useFormFieldError(name?: string): string | undefined {
	const context = useFormFieldContext(false)
	if(!name || !context) return undefined

	return formFieldErrorMessage(context.state.errors, name)
}

export function useFormField(
	path?: string,
	defaultValue?: unknown,
): [unknown, (value: unknown) => void] {
	const context = useFormFieldContext(false)
	const setContextValue = context?.setValue
	const seedContextDefault = context?.seedDefault
	const storedValue = path !== undefined && context !== null ? context.getValue(path) : undefined

	useLayoutEffect(() => {
		if(path === undefined || seedContextDefault === undefined || defaultValue === undefined) return
		if(storedValue !== undefined) return
		seedContextDefault(path, defaultValue)
	}, [path, seedContextDefault, defaultValue, storedValue])

	const setValueForPath = useCallback(
		(newValue: unknown) => {
			if(path === undefined || setContextValue === undefined) return
			setContextValue(path, newValue)
		},
		[path, setContextValue]
	)

	const resolvedValue = storedValue !== undefined ? storedValue : defaultValue

	return [resolvedValue, setValueForPath]
}
