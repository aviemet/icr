import { type FormDataConvertible } from "@inertiajs/core"

export type SubmitWith<T = Record<string, FormDataConvertible>> = (data: T) => Promise<unknown>

export type NormalizeSubmitError = (error: unknown) => Record<string, string>

function isRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === "object" && value !== null && !Array.isArray(value)
}

function stringErrorsFrom(value: unknown): Record<string, string> | undefined {
	if(!isRecord(value)) {
		return undefined
	}

	const errors: Record<string, string> = {}
	for(const [key, entry] of Object.entries(value)) {
		if(typeof entry === "string" && entry.trim() !== "") {
			errors[key] = entry
			continue
		}

		if(Array.isArray(entry) && typeof entry[0] === "string" && entry[0].trim() !== "") {
			errors[key] = entry[0]
		}
	}

	if(Object.keys(errors).length === 0) {
		return undefined
	}

	return errors
}

export function defaultNormalizeSubmitError(error: unknown): Record<string, string> {
	if(!isRecord(error)) {
		return {}
	}

	const response = error.response
	if(isRecord(response)) {
		const data = response.data
		if(isRecord(data)) {
			const fromResponse = stringErrorsFrom(data.errors)
			if(fromResponse !== undefined) {
				return fromResponse
			}
		}
	}

	const fromError = stringErrorsFrom(error.errors)
	if(fromError !== undefined) {
		return fromError
	}

	return {}
}
