import { act, renderHook } from "@testing-library/react"
import { afterEach, describe, expect, it } from "vitest"

import {
	calendarPopoverKeepOpenProps,
	useCalendarPopover,
} from "@/components/Calendar/components/CalendarPopover/useCalendarPopover"

function openPopover() {
	const popoverElement = document.createElement("div")
	const clickedElement = document.createElement("div")
	document.body.append(popoverElement, clickedElement)

	const hook = renderHook(() => useCalendarPopover())
	hook.result.current.popoverRef.current = popoverElement
	act(() => {
		hook.result.current.handleClick({
			type: "background",
			date: new Date("2026-11-16T09:00:00"),
			element: clickedElement,
		})
	})

	return hook
}

function appendKeepOpenElement() {
	const keepOpenElement = document.createElement("div")
	const [attribute] = Object.keys(calendarPopoverKeepOpenProps)
	keepOpenElement.setAttribute(attribute, "true")
	const inner = document.createElement("button")
	keepOpenElement.append(inner)
	document.body.append(keepOpenElement)
	return inner
}

describe("useCalendarPopover dismissal", () => {
	afterEach(() => {
		document.body.innerHTML = ""
	})

	it("closes on a mousedown outside the popover", () => {
		const { result } = openPopover()
		expect(result.current.popoverOpen).toBe(true)

		act(() => {
			document.body.dispatchEvent(new MouseEvent("mousedown", { bubbles: true }))
		})

		expect(result.current.popoverOpen).toBe(false)
	})

	it("closes on Escape", () => {
		const { result } = openPopover()

		act(() => {
			document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }))
		})

		expect(result.current.popoverOpen).toBe(false)
	})

	it("stays open for a mousedown inside a keep-open element", () => {
		const { result } = openPopover()
		const inner = appendKeepOpenElement()

		act(() => {
			inner.dispatchEvent(new MouseEvent("mousedown", { bubbles: true }))
		})

		expect(result.current.popoverOpen).toBe(true)
	})

	it("stays open on Escape while a keep-open element is mounted", () => {
		const { result } = openPopover()
		appendKeepOpenElement()

		act(() => {
			document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }))
		})

		expect(result.current.popoverOpen).toBe(true)
	})
})
