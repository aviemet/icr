import {
	type FormDataConvertible,
	type FormDataConvertibleValue,
	type Method,
	type PendingVisit,
	type UrlMethodPair,
	type UseFormSubmitOptions,
} from "@inertiajs/core"
import { useForm } from "@inertiajs/react"
import { cloneDeep } from "es-toolkit"
import { get, set } from "es-toolkit/compat"
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react"

import { useModalContext } from "@/components/Modal"
import { renameObjectWithAttributes } from "@/lib/collections"

import {
	defaultNormalizeSubmitError,
	type NormalizeSubmitError,
	type SubmitWith,
} from "./customSubmit"
import { FormBaseErrors } from "./FormBaseErrors"
import { FormFieldContextProvider, type FormContextValue, type FormState } from "./FormFieldContext"
import {
	nameToPath,
	serializeMoney,
	toFormDataRecord,
	toFormFieldConvertible,
} from "./formFieldUtils"

type InertiaFormData = Record<string, FormDataConvertible>
type FormDepth1 = FormDataConvertibleValue | FormDataConvertibleValue[] | Record<string, FormDataConvertibleValue>
type FormDepth2 = FormDataConvertibleValue | FormDepth1[] | Record<string, FormDepth1>
type FormDepth3 = FormDataConvertibleValue | FormDepth2[] | Record<string, FormDepth2>
type FormDepth4 = FormDataConvertibleValue | FormDepth3[] | Record<string, FormDepth3>
type FormDepth5 = FormDataConvertibleValue | FormDepth4[] | Record<string, FormDepth4>
type BoundedInertiaFormData = Record<string, FormDepth5>

const RECENTLY_SUCCESSFUL_TIMEOUT_MS = 2000

function normalizeMethod(method: Method | Uppercase<Method> | undefined): Method {
	const lowered = (method ?? "post").toLowerCase()
	if(
		lowered === "get" ||
		lowered === "post" ||
		lowered === "put" ||
		lowered === "patch" ||
		lowered === "delete"
	) {
		return lowered
	}
	return "post"
}

function isUrlMethodPair(action: string | UrlMethodPair | undefined): action is UrlMethodPair {
	return typeof action === "object" && action !== null && "url" in action && "method" in action
}

export interface FormProps<TFormData extends Record<string, unknown> = Record<string, unknown>>
	extends Omit<
		React.FormHTMLAttributes<HTMLFormElement>,
		"action" | "children" | "method" | "onError" | "onProgress"
	> {
	action?: string | UrlMethodPair
	children: ReactNode
	initialData?: TFormData
	method?: Method | Uppercase<Method>
	normalizeSubmitError?: NormalizeSubmitError
	onBefore?: (visit?: PendingVisit) => boolean | void
	onCancel?: UseFormSubmitOptions["onCancel"]
	onError?: UseFormSubmitOptions["onError"]
	onFinish?: UseFormSubmitOptions["onFinish"]
	onProgress?: UseFormSubmitOptions["onProgress"]
	onSuccess?: UseFormSubmitOptions["onSuccess"]
	railsAttributes?: boolean
	submitWith?: SubmitWith<TFormData>
	transform?: (data: InertiaFormData) => InertiaFormData
}

export function Form<TFormData extends Record<string, unknown> = Record<string, unknown>>({
	action,
	children,
	initialData,
	method = "post",
	normalizeSubmitError = defaultNormalizeSubmitError,
	onBefore,
	onCancel,
	onError,
	onFinish,
	onProgress,
	onSuccess,
	onSubmit,
	railsAttributes = true,
	submitWith,
	transform,
	...htmlFormProps
}: FormProps<TFormData>) {
	const modal = useModalContext(false)
	const [initialFormData] = useState<BoundedInertiaFormData>(() => toFormDataRecord(initialData) as BoundedInertiaFormData)
	const form = useForm<BoundedInertiaFormData>(initialFormData)

	const [customProcessing, setCustomProcessing] = useState(false)
	const [customWasSuccessful, setCustomWasSuccessful] = useState(false)
	const [customRecentlySuccessful, setCustomRecentlySuccessful] = useState(false)
	const recentlySuccessfulTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)
	const isMountedRef = useRef(true)

	useEffect(() => {
		isMountedRef.current = true
		return () => {
			isMountedRef.current = false
			if(recentlySuccessfulTimeoutRef.current !== null) {
				clearTimeout(recentlySuccessfulTimeoutRef.current)
			}
		}
	}, [])

	const resolvedMethod: Method = isUrlMethodPair(action)
		? action.method
		: normalizeMethod(method)
	const resolvedUrl: string = isUrlMethodPair(action)
		? action.url
		: (action ?? "")

	const dataRef = useRef<BoundedInertiaFormData>(form.data)
	useLayoutEffect(() => {
		dataRef.current = form.data
	}, [form.data])

	const setFormData = form.setData
	const setFormDefaults = form.setDefaults

	const getValue = useCallback(
		(name: string): unknown => {
			const path = nameToPath(name)
			return get(form.data, path)
		},
		[form.data],
	)

	const setValue = useCallback(
		(name: string, value: unknown) => {
			const path = nameToPath(name)
			const convertible = toFormFieldConvertible(value) as FormDepth5
			const nextData = set(cloneDeep(dataRef.current), path, convertible)
			dataRef.current = nextData
			setFormData(nextData)
		},
		[setFormData],
	)

	const seedDefault = useCallback(
		(name: string, value: unknown) => {
			const path = nameToPath(name)
			if(get(dataRef.current, path) !== undefined) return
			const convertible = toFormFieldConvertible(value) as FormDepth5
			const nextData = set(cloneDeep(dataRef.current), path, convertible)
			dataRef.current = nextData
			setFormData(nextData)
			setFormDefaults(path, convertible)
		},
		[setFormData, setFormDefaults],
	)

	const buildPayload = useCallback(
		(currentData: InertiaFormData): InertiaFormData => {
			const serialized = serializeMoney(currentData)
			const renamed = railsAttributes ? renameObjectWithAttributes(serialized) : serialized
			return transform ? transform(renamed) : renamed
		},
		[railsAttributes, transform],
	)

	const runSubmit = useCallback(() => {
		if(submitWith) {
			if(onBefore?.() === false) return

			const payload = buildPayload(dataRef.current)
			form.clearErrors()
			setCustomProcessing(true)

			submitWith(payload as TFormData)
				.then(() => {
					form.setDefaults()
					modal?.close()
					if(!isMountedRef.current) return
					setCustomProcessing(false)
					setCustomWasSuccessful(true)
					setCustomRecentlySuccessful(true)
					if(recentlySuccessfulTimeoutRef.current !== null) {
						clearTimeout(recentlySuccessfulTimeoutRef.current)
					}
					recentlySuccessfulTimeoutRef.current = setTimeout(() => {
						if(isMountedRef.current) {
							setCustomRecentlySuccessful(false)
						}
					}, RECENTLY_SUCCESSFUL_TIMEOUT_MS)
				})
				.catch((caughtError: unknown) => {
					if(!isMountedRef.current) return
					setCustomProcessing(false)
					const normalizedErrors = normalizeSubmitError(caughtError)
					if(Object.keys(normalizedErrors).length > 0) {
						form.setError(normalizedErrors)
					}
				})
			return
		}

		const payload = buildPayload(dataRef.current)
		form.transform(() => payload)
		form.submit(resolvedMethod, resolvedUrl, {
			onBefore,
			onCancel,
			onError,
			onFinish,
			onProgress,
			onSuccess: (page) => {
				form.setDefaults()
				modal?.close()
				return onSuccess?.(page)
			},
		})
	}, [
		buildPayload,
		form,
		modal,
		normalizeSubmitError,
		onBefore,
		onCancel,
		onError,
		onFinish,
		onProgress,
		onSuccess,
		resolvedMethod,
		resolvedUrl,
		submitWith,
	])

	const setErrorFromState = useCallback(
		(field: string, message: string) => {
			form.setError(field, message)
		},
		[form],
	)

	const clearErrorsFromState = useCallback(
		(...fields: string[]) => {
			form.clearErrors(...fields)
		},
		[form],
	)

	const resetFromState = useCallback(
		(...fields: string[]) => {
			form.reset(...fields)
		},
		[form],
	)

	const processing = submitWith ? customProcessing : form.processing
	const wasSuccessful = submitWith ? customWasSuccessful : form.wasSuccessful
	const recentlySuccessful = submitWith ? customRecentlySuccessful : form.recentlySuccessful

	const state = useMemo<FormState>(
		() => ({
			errors: form.errors,
			hasErrors: form.hasErrors,
			processing,
			progress: form.progress,
			isDirty: form.isDirty,
			wasSuccessful,
			recentlySuccessful,
			setError: setErrorFromState,
			clearErrors: clearErrorsFromState,
			reset: resetFromState,
			submit: runSubmit,
		}),
		[
			clearErrorsFromState,
			form.errors,
			form.hasErrors,
			form.isDirty,
			form.progress,
			processing,
			recentlySuccessful,
			resetFromState,
			runSubmit,
			setErrorFromState,
			wasSuccessful,
		],
	)

	const contextValue = useMemo<FormContextValue>(
		() => ({
			data: form.data,
			getValue,
			setValue,
			seedDefault,
			state,
		}),
		[form.data, getValue, setValue, seedDefault, state],
	)

	const handleSubmit = (event: React.SubmitEvent<HTMLFormElement>) => {
		onSubmit?.(event)
		if(event.defaultPrevented) return
		event.preventDefault()
		event.stopPropagation()
		runSubmit()
	}

	return (
		<FormFieldContextProvider value={ contextValue }>
			<form
				action={ resolvedUrl || undefined }
				method={ resolvedMethod }
				onSubmit={ handleSubmit }
				{ ...htmlFormProps }
			>
				<FormBaseErrors />
				{ children }
			</form>
		</FormFieldContextProvider>
	)
}
