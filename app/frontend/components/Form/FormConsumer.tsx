import React, { useCallback, useEffect, useMemo, useRef } from "react"

import { useFormFieldContext, type FormConsumerState } from "./FormFieldContext"

interface FormConsumerProps {
	children?: (state: FormConsumerState) => React.ReactNode
	onChange?: (state: FormConsumerState) => void
}

export function FormConsumer({ children, onChange }: FormConsumerProps) {
	const { data, state: formState } = useFormFieldContext()

	const getFormData = useCallback(() => data, [data])

	const consumerState = useMemo<FormConsumerState>(
		() => ({
			getFormData,
			slotProps: formState,
		}),
		[getFormData, formState],
	)

	const previousDataRef = useRef(data)

	useEffect(() => {
		if(previousDataRef.current === data) return
		previousDataRef.current = data
		onChange?.(consumerState)
	}, [consumerState, data, onChange])

	return <>{ children ? children(consumerState) : null }</>
}
