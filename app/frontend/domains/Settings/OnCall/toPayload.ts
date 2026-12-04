import { type FormDataConvertible } from "@inertiajs/core"

export type FormPayload = Record<string, FormDataConvertible>

export function toPayload(value: FormDataConvertible): FormPayload {
	if(value === null || typeof value !== "object" || Array.isArray(value) || value instanceof Date || value instanceof Blob) return {}

	return value
}
