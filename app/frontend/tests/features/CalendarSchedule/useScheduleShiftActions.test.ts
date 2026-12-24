import { act, renderHook } from "@testing-library/react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { useScheduleShiftActions } from "@/features/CalendarSchedule/useScheduleShiftActions"

interface PasteState {
	copiedShift?: object
	pasteAt: ReturnType<typeof vi.fn>
	onShiftPasted: (shiftId: string) => void
}

const pasteState = vi.hoisted((): PasteState => ({
	copiedShift: undefined,
	pasteAt: vi.fn(),
	onShiftPasted: () => {},
}))

vi.mock("@/features/CalendarSchedule/usePasteShift", () => ({
	usePasteShift: ({ onShiftPasted }: { onShiftPasted: (shiftId: string) => void }) => {
		pasteState.onShiftPasted = onShiftPasted
		return { copiedShift: pasteState.copiedShift, pasteAt: pasteState.pasteAt }
	},
}))

const events = [{
	id: "event-1",
	title: "Shift",
	start: new Date(2026, 0, 1, 8),
	end: new Date(2026, 0, 1, 12),
	resources: { shift: { id: "shift-9" } },
}]

beforeEach(() => {
	pasteState.copiedShift = undefined
	pasteState.pasteAt.mockReset()
})

describe("useScheduleShiftActions", () => {
	it("focuses a pasted shift only after its combine offer is answered", () => {
		const { result } = renderHook(() => useScheduleShiftActions({ slug: "client-1" }))

		act(() => pasteState.onShiftPasted("shift-9"))
		expect(result.current.combineShiftId).toBe("shift-9")
		expect(result.current.pasteFocusEventIdFor(events)).toBeUndefined()

		act(() => result.current.handleCombineOfferConsumed())
		expect(result.current.combineShiftId).toBeNull()
		expect(result.current.pasteFocusEventIdFor(events)).toBe("event-1")

		act(() => result.current.clearPasteFocus())
		expect(result.current.pasteFocusEventIdFor(events)).toBeUndefined()
	})

	it("pastes on a background click only while a shift is copied", () => {
		const element = document.createElement("div")
		const date = new Date(2026, 0, 2)
		const { result, rerender } = renderHook(() => useScheduleShiftActions({ slug: "client-1" }))

		expect(result.current.handleCalendarClick({ type: "background", date, element })).toBeUndefined()
		expect(pasteState.pasteAt).not.toHaveBeenCalled()

		pasteState.copiedShift = {}
		rerender()

		expect(result.current.handleCalendarClick({ type: "background", date, element })).toBe(true)
		expect(pasteState.pasteAt).toHaveBeenCalledWith({ date, time: undefined })
	})
})
