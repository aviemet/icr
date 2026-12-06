import { cleanup, render, screen } from "@testing-library/react"
import dayjs from "dayjs"
import { beforeEach, describe, expect, it } from "vitest"

import { CalendarProvider } from "@/components/Calendar"
import * as baseEventClasses from "@/components/Calendar/components/Event/Event.css"
import { Event as TimeGridEvent } from "@/components/Calendar/components/TimeGrid/components/Event"
import * as timeGridEventClasses from "@/components/Calendar/components/TimeGrid/components/Event/Event.css"
import { dayJsLocalizer } from "@/components/Calendar/lib/localizers"

const localizer = dayJsLocalizer(dayjs)

interface TestWrapperProps {
	children: React.ReactNode
}

function TestWrapper({ children }: TestWrapperProps) {
	return (
		<CalendarProvider
			value={ {
				date: new Date(),
				events: [],
				draftEvents: [],
				upsertDraftEvent: () => {},
				patchDraftEvent: () => {},
				removeDraftEvent: () => {},
				closePopover: () => {},
				localizer,
				handleViewChange: () => {},
				handleDateChange: () => {},
				onClick: () => {},
				resourcesById: new Map(),
				groupByResource: false,
				maxEvents: Infinity,
				prevDate: new Date(),
				currentView: "week",
				getEventTitle: (event) => event.title,
			} }
		>
			{ children }
		</CalendarProvider>
	)
}

beforeEach(() => {
	cleanup()
})

describe("TimeGrid event classes", () => {
	it("includes both base and time-grid event classes", () => {
		render(
			<TimeGridEvent
				event={ {
					id: "1",
					title: "Shift",
					start: new Date(),
					end: new Date(),
				} }
				localizer={ localizer }
				displayProperties={ {
					displayStart: new Date(),
					displayEnd: new Date(),
					columnStart: 1,
					columnSpan: 1,
					rowStart: 1,
					rowEnd: 2,
				} }
				startTime={ new Date() }
				timeIncrement={ 30 }
			/>,
			{ wrapper: TestWrapper }
		)

		const eventElement = screen.getByText("Shift").closest("div")
		expect(eventElement).not.toBeNull()
		expect(eventElement).toHaveClass(baseEventClasses.event)
		expect(eventElement).toHaveClass(timeGridEventClasses.timeGridEvent)
	})
	it.each([
		{ label: "open shift", event: { open: true, borderColor: "#112233" }, expected: "#112233" },
		{ label: "non-shift event", event: { borderColor: "#445566" }, expected: "#445566" },
	])("draws the accent border for a $label", ({ event, expected }) => {
		render(
			<TimeGridEvent
				event={ { id: "1", title: "Accent", start: new Date(), end: new Date(), ...event } }
				localizer={ localizer }
				displayProperties={ {
					displayStart: new Date(),
					displayEnd: new Date(),
					columnStart: 1,
					columnSpan: 1,
					rowStart: 1,
					rowEnd: 2,
				} }
				startTime={ new Date() }
				timeIncrement={ 30 }
			/>,
			{ wrapper: TestWrapper }
		)

		const eventElement = screen.getByText("Accent").closest("div")
		expect(eventElement).toHaveClass(timeGridEventClasses.accentBorder)
		expect(eventElement?.style.getPropertyValue("--event-border-color")).toBe(expected)
	})

	it("leaves a plain event without an accent border", () => {
		render(
			<TimeGridEvent
				event={ { id: "1", title: "Plain", start: new Date(), end: new Date() } }
				localizer={ localizer }
				displayProperties={ {
					displayStart: new Date(),
					displayEnd: new Date(),
					columnStart: 1,
					columnSpan: 1,
					rowStart: 1,
					rowEnd: 2,
				} }
				startTime={ new Date() }
				timeIncrement={ 30 }
			/>,
			{ wrapper: TestWrapper }
		)

		expect(screen.getByText("Plain").closest("div")).not.toHaveClass(timeGridEventClasses.accentBorder)
	})
})
