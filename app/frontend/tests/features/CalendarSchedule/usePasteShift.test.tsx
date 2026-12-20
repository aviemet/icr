import { act, renderHook } from "@testing-library/react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { type CopiedShift } from "@/features/CalendarSchedule/pasteShift"
import { usePasteShift } from "@/features/CalendarSchedule/usePasteShift"

const createEventState = vi.hoisted(() => ({
	mutateAsync: vi.fn(),
}))

vi.mock("@/queries/clients", () => ({
	useCreateClientCalendarEvent: () => ({ mutateAsync: createEventState.mutateAsync }),
}))

const scheduleAlertsState = vi.hoisted(() => ({
	preview: vi.fn(),
	promptForExplanation: vi.fn(),
}))

vi.mock("@/features/ScheduleAlerts", () => ({
	previewScheduleAlerts: scheduleAlertsState.preview,
	useScheduleAlertExplanation: () => ({
		opened: false,
		alerts: [],
		promptForExplanation: scheduleAlertsState.promptForExplanation,
		confirm: vi.fn(),
		cancel: vi.fn(),
	}),
}))

vi.mock("react-i18next", () => ({
	useTranslation: () => ({ t: (key: string) => key }),
}))

const notificationState = vi.hoisted(() => ({
	showNotification: vi.fn(),
}))

vi.mock("@mantine/notifications", () => ({
	showNotification: notificationState.showNotification,
}))

const copiedShift: CopiedShift = {
	employeeId: "employee-1",
	supportContactId: "",
	serviceTypeId: "regular",
	clientIds: ["client-1"],
	notes: "Bring lunch",
	startsAt: new Date(2026, 0, 1, 8, 0),
	endsAt: new Date(2026, 0, 1, 16, 0),
	durationMs: 8 * 60 * 60 * 1000,
	assigneeLabel: "Maria",
}

beforeEach(() => {
	createEventState.mutateAsync.mockReset()
	scheduleAlertsState.preview.mockReset()
	scheduleAlertsState.promptForExplanation.mockReset()
	notificationState.showNotification.mockReset()
	scheduleAlertsState.preview.mockResolvedValue({ alerts: [], requires_explanation: false })
})

describe("usePasteShift", () => {
	it("creates the pasted shift, clears the clipboard, and reports the saved shift id", async () => {
		const onShiftPasted = vi.fn()
		createEventState.mutateAsync.mockResolvedValue({ shift: { id: "shift-9" } })

		const { result } = renderHook(() => usePasteShift({
			slug: "client-1",
			onShiftPasted,
		}))

		act(() => {
			result.current.startPaste(copiedShift)
		})
		await act(async () => {
			await result.current.pasteAt({ date: new Date(2026, 0, 5) })
		})

		expect(scheduleAlertsState.preview).toHaveBeenCalledWith(expect.objectContaining({
			calendar_event: expect.objectContaining({
				starts_at: new Date(2026, 0, 5, 8, 0).toISOString(),
			}),
		}))
		expect(createEventState.mutateAsync).toHaveBeenCalledWith(expect.objectContaining({
			calendar_event: expect.objectContaining({
				starts_at: new Date(2026, 0, 5, 8, 0).toISOString(),
				ends_at: new Date(2026, 0, 5, 16, 0).toISOString(),
			}),
		}))
		expect(onShiftPasted).toHaveBeenCalledWith("shift-9")
		expect(result.current.copiedShift).toBeNull()
		expect(notificationState.showNotification).not.toHaveBeenCalled()
	})

	it("keeps the copied shift and toasts the server error when the create is rejected", async () => {
		createEventState.mutateAsync.mockRejectedValue({
			response: {
				data: {
					errors: { base: "Employee already has a shift then" },
				},
			},
		})

		const { result } = renderHook(() => usePasteShift({ slug: "client-1" }))

		act(() => {
			result.current.startPaste(copiedShift)
		})
		await act(async () => {
			await result.current.pasteAt({ date: new Date(2026, 0, 5) })
		})

		expect(result.current.copiedShift).toEqual(copiedShift)
		expect(notificationState.showNotification).toHaveBeenCalledWith({
			color: "red",
			position: "top-right",
			message: "Employee already has a shift then",
		})
		expect(result.current.pasting).toBe(false)
	})

	it("attaches the overtime explanation to the create payload", async () => {
		const onShiftPasted = vi.fn()
		scheduleAlertsState.preview.mockResolvedValue({
			alerts: [{ kind: "overtime" }],
			requires_explanation: true,
		})
		scheduleAlertsState.promptForExplanation.mockResolvedValue("Family called in sick")
		createEventState.mutateAsync.mockResolvedValue({ shift: { id: "shift-9" } })

		const { result } = renderHook(() => usePasteShift({
			slug: "client-1",
			onShiftPasted,
		}))

		act(() => {
			result.current.startPaste(copiedShift)
		})
		await act(async () => {
			await result.current.pasteAt({
				date: new Date(2026, 0, 5),
				time: new Date(2026, 0, 5, 13, 0),
			})
		})

		expect(createEventState.mutateAsync).toHaveBeenCalledWith(expect.objectContaining({
			scheduling_explanation: "Family called in sick",
			calendar_event: expect.objectContaining({
				starts_at: new Date(2026, 0, 5, 13, 0).toISOString(),
				ends_at: new Date(2026, 0, 5, 21, 0).toISOString(),
			}),
		}))
		expect(onShiftPasted).toHaveBeenCalledWith("shift-9")
	})
})
