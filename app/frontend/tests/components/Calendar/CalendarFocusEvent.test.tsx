import { cleanup, render } from "@testing-library/react"
import { useRef } from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { type BaseCalendarEvent, type CalendarClickTarget } from "@/components/Calendar"
import { useCalendarFocusEvent } from "@/components/Calendar/components/CalendarPopover/useCalendarFocusEvent"

interface HarnessProps {
	focusEventId?: string
	events: BaseCalendarEvent[]
	onFocusOpen: (target: CalendarClickTarget) => void
	onFocusEventHandled: () => void
}

function Harness({ focusEventId, events, onFocusOpen, onFocusEventHandled }: HarnessProps) {
	const containerRef = useRef<HTMLDivElement>(null)

	useCalendarFocusEvent({
		focusEventId,
		events,
		containerRef,
		onFocusOpen,
		onFocusEventHandled,
	})

	return (
		<div ref={ containerRef }>
			{ events.map((event) => (
				<div key={ event.id } data-event-id={ event.id }>
					{ event.title }
				</div>
			)) }
		</div>
	)
}

describe("useCalendarFocusEvent", () => {
	beforeEach(() => {
		cleanup()
	})

	it("opens the popover once for the focused event, notifies the caller, and does not reopen on rerender", () => {
		const onFocusOpen = vi.fn()
		const onFocusEventHandled = vi.fn()
		const events: BaseCalendarEvent[] = [
			{
				id: "event-1",
				title: "Morning Shift",
				start: new Date("2026-11-21T09:00:00Z"),
				end: new Date("2026-11-21T17:00:00Z"),
				allDay: false,
			},
		]

		const { rerender } = render(
			<Harness
				focusEventId="event-1"
				events={ events }
				onFocusOpen={ onFocusOpen }
				onFocusEventHandled={ onFocusEventHandled }
			/>,
		)

		expect(onFocusOpen).toHaveBeenCalledTimes(1)
		expect(onFocusOpen).toHaveBeenCalledWith(expect.objectContaining({
			type: "event",
			event: events[0],
		}))
		expect(onFocusEventHandled).toHaveBeenCalledTimes(1)

		rerender(
			<Harness
				focusEventId="event-1"
				events={ [...events] }
				onFocusOpen={ onFocusOpen }
				onFocusEventHandled={ onFocusEventHandled }
			/>,
		)

		expect(onFocusOpen).toHaveBeenCalledTimes(1)
		expect(onFocusEventHandled).toHaveBeenCalledTimes(1)
	})
})
