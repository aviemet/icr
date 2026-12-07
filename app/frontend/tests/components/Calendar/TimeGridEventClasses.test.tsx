import { cleanup, render, screen } from "@testing-library/react"
import dayjs from "dayjs"
import { beforeEach, describe, expect, it } from "vitest"

import { CalendarProvider } from "@/components/Calendar"
import * as baseEventClasses from "@/components/Calendar/components/Event/Event.css"
import { Event as TimeGridEvent, EventWrapper as TimeGridEventWrapper } from "@/components/Calendar/components/TimeGrid/components/Event"
import * as timeGridEventClasses from "@/components/Calendar/components/TimeGrid/components/Event/Event.css"
import { dimmed as dimmedClass } from "@/components/Calendar/lib/eventDimming.css"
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
	it("puts the border on the inner event and the bars on the wrapper", () => {
		const displayProperties = {
			displayStart: new Date(),
			displayEnd: new Date(),
			columnStart: 1,
			columnSpan: 1,
			rowStart: 1,
			rowEnd: 2,
		}
		const event = {
			id: "1",
			title: "Adorned",
			start: new Date(),
			end: new Date(),
			barLeftColor: "#112233",
			barRightColor: "#445566",
			borderLeftColor: "#778899",
		}

		render(
			<TimeGridEventWrapper event={ event } displayProperties={ displayProperties }>
				<TimeGridEvent
					event={ event }
					localizer={ localizer }
					displayProperties={ displayProperties }
					startTime={ new Date() }
					timeIncrement={ 30 }
				/>
			</TimeGridEventWrapper>,
			{ wrapper: TestWrapper }
		)

		const eventElement = screen.getByText("Adorned").closest("div") as HTMLElement
		const wrapperElement = eventElement.parentElement as HTMLElement

		expect(eventElement).toHaveClass(baseEventClasses.hasBorderLeft)
		expect(eventElement.style.getPropertyValue("--event-border-left-color")).toBe("#778899")
		expect(wrapperElement).toHaveClass(baseEventClasses.barLeft)
		expect(wrapperElement).toHaveClass(baseEventClasses.barRight)
		expect(wrapperElement.style.getPropertyValue("--event-bar-left-color")).toBe("#112233")
		expect(wrapperElement.style.getPropertyValue("--event-bar-right-color")).toBe("#445566")
	})

	it("dims the wrapper only for events flagged as dimmed", () => {
		const displayProperties = {
			displayStart: new Date(),
			displayEnd: new Date(),
			columnStart: 1,
			columnSpan: 1,
			rowStart: 1,
			rowEnd: 2,
		}
		const renderWrappedEvent = (title: string, dimmed: boolean) => {
			const event = { id: title, title, start: new Date(), end: new Date(), dimmed }
			return (
				<TimeGridEventWrapper event={ event } displayProperties={ displayProperties }>
					<TimeGridEvent
						event={ event }
						localizer={ localizer }
						displayProperties={ displayProperties }
						startTime={ new Date() }
						timeIncrement={ 30 }
					/>
				</TimeGridEventWrapper>
			)
		}

		render(
			<>
				{ renderWrappedEvent("Dimmed", true) }
				{ renderWrappedEvent("Clear", false) }
			</>,
			{ wrapper: TestWrapper }
		)

		const dimmedWrapper = screen.getByText("Dimmed").closest("div")?.parentElement
		const clearWrapper = screen.getByText("Clear").closest("div")?.parentElement
		expect(dimmedWrapper).toHaveClass(dimmedClass)
		expect(clearWrapper).not.toHaveClass(dimmedClass)
	})

	it("leaves a plain event without a left border", () => {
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

		expect(screen.getByText("Plain").closest("div")).not.toHaveClass(baseEventClasses.hasBorderLeft)
	})
})
