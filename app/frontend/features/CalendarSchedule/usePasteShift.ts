import { showNotification } from "@mantine/notifications"
import { useCallback, useEffect, useRef, useState } from "react"
import { useTranslation } from "react-i18next"

import { previewScheduleAlerts, useScheduleAlertExplanation } from "@/features/ScheduleAlerts"
import { useCreateClientCalendarEvent } from "@/queries/clients"

import {
	pasteErrorMessage,
	pasteShiftPayload,
	pasteTimesForContext,
	type CopiedShift,
	type PasteShiftContext,
} from "./pasteShift"

interface UsePasteShiftOptions {
	slug: string
	householdSlug?: string
	onShiftPasted?: (shiftId: string) => void
}

export function usePasteShift({ slug, householdSlug, onShiftPasted }: UsePasteShiftOptions) {
	const { t } = useTranslation()
	const [copiedShift, setCopiedShift] = useState<CopiedShift | null>(null)
	const [pasting, setPasting] = useState(false)
	const pastingRef = useRef(false)
	const explanation = useScheduleAlertExplanation()
	const createEvent = useCreateClientCalendarEvent({ params: { slug, householdSlug } })

	const startPaste = useCallback((nextCopiedShift: CopiedShift) => {
		setCopiedShift(nextCopiedShift)
	}, [])

	const cancelPaste = useCallback(() => {
		if(pastingRef.current) return
		setCopiedShift(null)
	}, [])

	useEffect(() => {
		if(!copiedShift || explanation.opened) return

		const handleKeyDown = (event: KeyboardEvent) => {
			if(event.key === "Escape") cancelPaste()
		}
		document.addEventListener("keydown", handleKeyDown)
		return () => document.removeEventListener("keydown", handleKeyDown)
	}, [cancelPaste, copiedShift, explanation.opened])

	const finishPasteAttempt = useCallback(() => {
		pastingRef.current = false
		setPasting(false)
	}, [])

	const pasteAt = useCallback(async (context: PasteShiftContext) => {
		if(!copiedShift || pastingRef.current) return

		pastingRef.current = true
		setPasting(true)

		const { startsAt, endsAt } = pasteTimesForContext(copiedShift, context)
		const payload = pasteShiftPayload(copiedShift, startsAt, endsAt)

		try {
			if(copiedShift.employeeId) {
				const preview = await previewScheduleAlerts(payload)
				if(preview.alerts.length > 0) {
					const explanationText = await explanation.promptForExplanation(preview.alerts)
					if(explanationText === null) {
						finishPasteAttempt()
						return
					}
					if(explanationText) payload.scheduling_explanation = explanationText
				}
			}

			const savedEvent = await createEvent.mutateAsync(payload)
			const savedShiftId = savedEvent.shift?.id
			setCopiedShift(null)
			finishPasteAttempt()
			if(savedShiftId) onShiftPasted?.(savedShiftId)
		} catch (pasteFailure) {
			showNotification({
				color: "red",
				position: "top-right",
				message: pasteErrorMessage(pasteFailure) ?? t("views.clients.schedule.paste_shift.error"),
			})
			finishPasteAttempt()
		}
	}, [copiedShift, createEvent, explanation, finishPasteAttempt, onShiftPasted, t])

	return {
		copiedShift,
		pasting,
		startPaste,
		cancelPaste,
		pasteAt,
		explanationOpened: explanation.opened,
		explanationAlerts: explanation.alerts,
		confirmExplanation: explanation.confirm,
		cancelExplanation: explanation.cancel,
	}
}
