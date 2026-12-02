import { type FormComponentProps, type FormComponentSlotProps, type FormDataConvertible } from "@inertiajs/core"
import { Form as InertiaForm, useFormContext } from "@inertiajs/react"
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, type ReactNode } from "react"

import { Box } from "@/components"
import { useModalContext } from "@/components/Modal"
import { renameObjectWithAttributes } from "@/lib/collections"

import {
	mergeSlotPropsWithSyntheticFallback,
	defaultNormalizeSubmitError,
	runSubmitWithIntercept,
	type NormalizeSubmitError,
	type SubmitWith,
} from "./customSubmit"
import { FormBaseErrors } from "./FormBaseErrors"
import { FormFieldProvider, useFormFieldContext } from "./FormFieldContext"
import { useSlotProps } from "./formFieldUtils"

type InertiaFormData = Record<string, FormDataConvertible>
type HTMLInputType = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement

const REMEMBER_PREFIX = "form:"

function isPlainObject(value: unknown): value is Record<string, unknown> {
	return value !== null && typeof value === "object" && !Array.isArray(value)
}

export interface FormProps<TFormData extends Record<string, unknown> = Record<string, unknown>>
	extends FormComponentProps<InertiaFormData>,
	Omit<React.FormHTMLAttributes<HTMLFormElement>, keyof FormComponentProps<InertiaFormData> | "children">,
	Omit<React.AllHTMLAttributes<HTMLFormElement>, keyof FormComponentProps<InertiaFormData> | "children"> {

	children: ReactNode
	initialData?: TFormData
	normalizeSubmitError?: NormalizeSubmitError
	railsAttributes?: boolean
	rememberKey?: string
	submitWith?: SubmitWith<TFormData>
}

function InertiaFormSlotPropsSync() {
	const inertiaForm = useFormContext()
	const { setSlotProps, slotProps } = useFormFieldContext()

	useLayoutEffect(() => {
		if(!inertiaForm) return

		const inertiaErrors = inertiaForm.errors ?? {}
		const currentErrors = slotProps?.errors ?? {}
		const inertiaHasErrors = Object.keys(inertiaErrors).length > 0
		const currentHasErrors = Object.keys(currentErrors).length > 0
		if(!inertiaHasErrors && currentHasErrors && slotProps) {
			setSlotProps({ ...inertiaForm, errors: slotProps.errors, hasErrors: true })
			return
		}

		setSlotProps(inertiaForm)
	}, [inertiaForm, setSlotProps, slotProps])

	return null
}

function loadRememberedData(key: string): Record<string, unknown> | undefined {
	try {
		const raw = localStorage.getItem(REMEMBER_PREFIX + key)
		if(!raw) return undefined
		const parsed = JSON.parse(raw)
		return isPlainObject(parsed) ? parsed : undefined
	} catch{
		return undefined
	}
}

function FormInner<TFormData extends Record<string, unknown>>({
	children,
	initialData,
	method = "post",
	normalizeSubmitError = defaultNormalizeSubmitError,
	onBefore,
	onSuccess,
	railsAttributes = true,
	rememberKey,
	submitWith,
	transform,
	...props
}: FormProps<TFormData>) {
	const modal = useModalContext(false)

	const composedTransform = useMemo((): ((data: InertiaFormData) => InertiaFormData) | undefined => {
		if(!railsAttributes && !transform) return undefined

		return (data: InertiaFormData) => {
			const next = railsAttributes ? renameObjectWithAttributes(data) : data
			return transform ? transform(next) : next
		}
	}, [railsAttributes, transform])

	const modalClosingSubmitWith = useMemo((): SubmitWith<TFormData> | undefined => {
		if(!submitWith) return undefined
		if(!modal) return submitWith

		return (data: TFormData) => submitWith(data).then((result) => {
			modal.close()
			return result
		})
	}, [submitWith, modal])

	const handleSuccess = useCallback(
		(page: Parameters<NonNullable<FormComponentProps<InertiaFormData>["onSuccess"]>>[0]) => {
			modal?.close()
			onSuccess?.(page)
		},
		[modal, onSuccess],
	)

	const wrapperRef = useRef<HTMLDivElement>(null)
	const appliedInitialDataRef = useRef(false)
	const initialDataRef = useRef(initialData)
	const rememberKeyRef = useRef(rememberKey)
	const { registerForm, handleFormChange, setSlotProps, applyInitialData, subscribeFormData } = useFormFieldContext()
	const slotProps = useSlotProps()
	const latestSlotPropsRef = useRef<FormComponentSlotProps | null>(null)
	useEffect(() => {
		latestSlotPropsRef.current = slotProps
	}, [slotProps])

	useLayoutEffect(() => {
		const form = wrapperRef.current?.querySelector("form") ?? null
		registerForm(form)

		let animationFrameId: number | undefined

		if(!appliedInitialDataRef.current) {
			const rememberedKey = rememberKeyRef.current
			const dataToApply = rememberedKey ? loadRememberedData(rememberedKey) : undefined
			const data = dataToApply ?? initialDataRef.current

			if(data) {
				animationFrameId = requestAnimationFrame(() => {
					const formEl = wrapperRef.current?.querySelector("form") ?? null
					if(formEl) registerForm(formEl)
					applyInitialData(data)
					appliedInitialDataRef.current = true
				})
			} else {
				appliedInitialDataRef.current = true
			}
		}

		return () => {
			if(animationFrameId !== undefined) {
				cancelAnimationFrame(animationFrameId)
			}
			registerForm(null)
		}
	}, [registerForm, applyInitialData])

	useEffect(() => {
		if(!rememberKey) return
		return subscribeFormData((data) => {
			try {
				localStorage.setItem(REMEMBER_PREFIX + rememberKey, JSON.stringify(data))
			} catch{
				// ignore quota / private mode
			}
		})
	}, [rememberKey, subscribeFormData])

	useEffect(() => {
		if(!rememberKey || !slotProps?.wasSuccessful) return
		try {
			localStorage.removeItem(REMEMBER_PREFIX + rememberKey)
		} catch{
			// ignore
		}
	}, [rememberKey, slotProps?.wasSuccessful])

	const handleInput = useCallback(
		(event: React.FormEvent<HTMLDivElement>) => {
			const el = event.target
			if(!(el instanceof Element)) return

			const target = el.closest<HTMLInputType>("input, select, textarea")
			if(target) handleFormChange({ target })
		},
		[handleFormChange]
	)

	const handleOnBefore = useCallback(
		(visit: Parameters<NonNullable<FormComponentProps<InertiaFormData>["onBefore"]>>[0]) => {
			const beforeResult = onBefore?.(visit)
			if(beforeResult === false) return false
			if(modalClosingSubmitWith) {
				const payload = visit.data
				if(!(payload instanceof FormData)) {
					const base = mergeSlotPropsWithSyntheticFallback(latestSlotPropsRef.current)
					runSubmitWithIntercept(
						payload,
						(data) => modalClosingSubmitWith(data as TFormData),
						setSlotProps,
						normalizeSubmitError,
						base
					)
				}
				return false
			}
			return beforeResult
		},
		[modalClosingSubmitWith, setSlotProps, normalizeSubmitError, onBefore]
	)

	return (
		<Box ref={ wrapperRef } onInput={ handleInput } onChange={ handleInput }>
			<InertiaForm<InertiaFormData>
				method={ method }
				onBefore={ handleOnBefore }
				onSuccess={ handleSuccess }
				transform={ composedTransform }
				{ ...props }
			>
				<InertiaFormSlotPropsSync />
				<FormBaseErrors />
				{ children }
			</InertiaForm>
		</Box>
	)
}

export function Form<TFormData extends Record<string, unknown>>({
	children,
	...props
}: FormProps<TFormData>) {
	return (
		<FormFieldProvider>
			<FormInner<TFormData> { ...props }>
				{ children }
			</FormInner>
		</FormFieldProvider>
	)
}
