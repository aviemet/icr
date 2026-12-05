import { useCallback, useRef, useState } from "react"

import { type ScheduleAlert } from "./previewScheduleAlerts"

type PromptResult = string | null

export function useScheduleAlertExplanation() {
	const [opened, setOpened] = useState(false)
	const [alerts, setAlerts] = useState<ScheduleAlert[]>([])
	const resolverRef = useRef<((value: PromptResult) => void) | null>(null)

	const promptForExplanation = useCallback((nextAlerts: ScheduleAlert[]) => {
		setAlerts(nextAlerts)
		setOpened(true)
		return new Promise<PromptResult>(resolve => {
			resolverRef.current = resolve
		})
	}, [])

	const resolve = useCallback((value: PromptResult) => {
		resolverRef.current?.(value)
		resolverRef.current = null
		setOpened(false)
		setAlerts([])
	}, [])

	const confirm = useCallback((explanation: string) => {
		resolve(explanation)
	}, [resolve])

	const cancel = useCallback(() => {
		resolve(null)
	}, [resolve])

	return {
		opened,
		alerts,
		promptForExplanation,
		confirm,
		cancel,
	}
}
