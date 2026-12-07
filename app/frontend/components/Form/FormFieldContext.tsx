import { type Progress } from "@inertiajs/core"

import { createContext } from "@/lib/hooks"

export interface FormState {
	errors: Record<string, string | string[] | undefined>
	hasErrors: boolean
	processing: boolean
	progress: Progress | null
	isDirty: boolean
	wasSuccessful: boolean
	recentlySuccessful: boolean
	setError: (field: string, message: string) => void
	clearErrors: (...fields: string[]) => void
	reset: (...fields: string[]) => void
	submit: () => void
}

export type FormConsumerState = {
	getFormData: () => Record<string, unknown>
	slotProps: FormState
}

export interface FormContextValue<TFormData extends Record<string, unknown> = Record<string, unknown>> {
	data: TFormData
	getValue: (name: string) => unknown
	setValue: (name: string, value: unknown) => void
	seedDefault: (name: string, value: unknown) => void
	state: FormState
}

export type FormFieldContextValue<TFormData extends Record<string, unknown> = Record<string, unknown>> =
	FormContextValue<TFormData>

const [useFormFieldContext, FormFieldContextProvider] = createContext<FormContextValue>()

export { FormFieldContextProvider, useFormFieldContext }
