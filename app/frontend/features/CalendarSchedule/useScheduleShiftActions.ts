import { useCallback, useRef, useState } from "react"

import { type BaseCalendarEvent, type CalendarClickTarget } from "@/components/Calendar"

import { findEventIdForShift } from "./focusShiftEvent"
import { usePasteShift } from "./usePasteShift"

interface UseScheduleShiftActionsOptions {
	slug: string
	householdSlug?: string
}

/**
 * Owns the paste, combine offer, and focus state shared by the client and household schedules.
 * A pasted shift takes focus once its combine offer has been answered.
 */
export function useScheduleShiftActions({ slug, householdSlug }: UseScheduleShiftActionsOptions) {
	const [combineShiftId, setCombineShiftId] = useState<string | null>(null)
	const [pasteFocusShiftId, setPasteFocusShiftId] = useState<string | undefined>(undefined)
	const pendingPasteFocusShiftIdRef = useRef<string | null>(null)

	const handleShiftPasted = useCallback((shiftId: string) => {
		pendingPasteFocusShiftIdRef.current = shiftId
		setCombineShiftId(shiftId)
	}, [])

	const handleCombineOfferConsumed = useCallback(() => {
		setCombineShiftId(null)
		const pendingShiftId = pendingPasteFocusShiftIdRef.current
		pendingPasteFocusShiftIdRef.current = null
		if(pendingShiftId) setPasteFocusShiftId(pendingShiftId)
	}, [])

	const pasteShift = usePasteShift({ slug, householdSlug, onShiftPasted: handleShiftPasted })

	const handleCalendarClick = useCallback((target: CalendarClickTarget) => {
		if(pasteShift.copiedShift && target.type === "background") {
			void pasteShift.pasteAt({ date: target.date, time: target.time })
			return true
		}
		return undefined
	}, [pasteShift])

	const clearPasteFocus = useCallback(() => setPasteFocusShiftId(undefined), [])

	const pasteFocusEventIdFor = (events: BaseCalendarEvent[]) => findEventIdForShift(events, pasteFocusShiftId)

	return {
		combineShiftId,
		setCombineShiftId,
		pasteShift,
		handleCalendarClick,
		handleCombineOfferConsumed,
		clearPasteFocus,
		pasteFocusEventIdFor,
	}
}
