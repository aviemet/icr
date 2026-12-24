import { renderHook } from "@testing-library/react"
import dayjs from "dayjs"
import { type PropsWithChildren } from "react"
import { describe, expect, it, vi } from "vitest"

import { type BaseCalendarEvent, CalendarProvider, type DailyTotalGroup } from "@/components/Calendar"
import { dayJsLocalizer } from "@/components/Calendar/lib/localizers"
import { useDailyTotalLines } from "@/components/Calendar/views/Month/useDailyTotalLines"

const day = new Date(2026, 0, 5)
const dayKey = day.toISOString()

const calendarEvent = (id: string, startHour: number, endHour: number, groupId: string, open = false): BaseCalendarEvent => ({
	id,
	title: id,
	start: new Date(2026, 0, 5, startHour),
	end: new Date(2026, 0, 5, endHour),
	open,
	dailyTotalGroupIds: [groupId],
})

const events = [calendarEvent("shift", 8, 12, "a"), calendarEvent("gap", 12, 14, "b", true)]

function renderLines(dailyTotalGroups?: DailyTotalGroup[]) {
	const wrapper = ({ children }: PropsWithChildren) => (
		<CalendarProvider
			value={ {
				date: day,
				events,
				draftEvents: [],
				upsertDraftEvent: vi.fn(),
				patchDraftEvent: vi.fn(),
				removeDraftEvent: vi.fn(),
				closePopover: vi.fn(),
				localizer: dayJsLocalizer(dayjs),
				handleViewChange: vi.fn(),
				handleDateChange: vi.fn(),
				onClick: vi.fn(),
				resourcesById: new Map(),
				groupByResource: false,
				maxEvents: Infinity,
				prevDate: day,
				currentView: "month",
				getEventTitle: () => "",
			} }
		>
			{ children }
		</CalendarProvider>
	)

	return renderHook(() => useDailyTotalLines({ dailyTotalGroups, flagIncompleteDailyTotals: true }), { wrapper }).result.current
}

describe("useDailyTotalLines", () => {
	it("reports a single flagged total when no groups are given", () => {
		for(const groups of [undefined, []]) {
			const { linesForDay, footerLines } = renderLines(groups)

			expect(footerLines).toBe(1)
			expect(linesForDay(dayKey)).toMatchObject([{ id: "total", minutes: 240, isIncomplete: true }])
		}
	})

	it("totals and flags each group separately", () => {
		const { linesForDay, footerLines } = renderLines([
			{ id: "a", label: "Ana", flagIncomplete: true },
			{ id: "b", label: "Ben", flagIncomplete: true },
		])

		expect(footerLines).toBe(2)
		expect(linesForDay(dayKey)).toMatchObject([
			{ id: "a", minutes: 240, isIncomplete: false },
			{ id: "b", minutes: 0, isIncomplete: true },
		])
	})
})
