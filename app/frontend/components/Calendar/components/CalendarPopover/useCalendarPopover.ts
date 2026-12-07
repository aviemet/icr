import { useDisclosure } from "@mantine/hooks"
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react"

import { CalendarClickTarget } from "@/components/Calendar"

interface PopoverPosition {
	top: number
	left: number
}

const defaultPopoverPosition = { top: 0, left: 0 }

export const calendarPopoverKeepOpenProps = { "data-calendar-popover-keep-open": true } as const

const keepOpenSelector = "[data-calendar-popover-keep-open]"

export interface UseCalendarPopoverReturn {
	popoverOpen: boolean
	target: CalendarClickTarget | null
	popoverPosition: PopoverPosition
	popoverRef: React.RefObject<HTMLDivElement | null>
	handleClick: (target: CalendarClickTarget) => void
	close: () => void
}

export function useCalendarPopover(): UseCalendarPopoverReturn {
	const [target, setTarget] = useState<CalendarClickTarget | null>(null)
	const [popoverPosition, setPopoverPosition] = useState<PopoverPosition>(defaultPopoverPosition)
	const [clickedElement, setClickedElement] = useState<HTMLElement | null>(null)

	const [opened, { close, open }] = useDisclosure(false)
	const popoverRef = useRef<HTMLDivElement>(null)

	useEffect(() => {
		if(!opened) return

		const handleClickOutside = (event: MouseEvent | TouchEvent) => {
			if(
				popoverRef.current &&
				event.target instanceof Node &&
				!popoverRef.current.contains(event.target) &&
				!(event.target instanceof Element && event.target.closest(keepOpenSelector))
			) {
				close()
			}
		}

		document.addEventListener("mousedown", handleClickOutside)
		document.addEventListener("touchstart", handleClickOutside)

		return () => {
			document.removeEventListener("mousedown", handleClickOutside)
			document.removeEventListener("touchstart", handleClickOutside)
		}
	}, [opened, close])

	const closePopover = useCallback(() => {
		close()
		setTarget(null)
		setClickedElement(null)
	}, [close])

	const openPopover = useCallback((newTarget: CalendarClickTarget, position: PopoverPosition) => {
		setTarget(newTarget)
		setPopoverPosition(position)
		open()
	}, [open])

	const handleClick = useCallback((newTarget: CalendarClickTarget) => {
		const rect = newTarget.element.getBoundingClientRect()
		const scrollTop = window.scrollY || document.documentElement.scrollTop
		const scrollLeft = window.scrollX || document.documentElement.scrollLeft

		const isTimeGrid = newTarget.element.closest('[data-calendar-view="time-grid"]') !== null

		let topPosition = rect.bottom + scrollTop

		if(isTimeGrid) {
			topPosition = rect.top + scrollTop
		}

		setClickedElement(newTarget.element)
		openPopover(newTarget, {
			top: topPosition,
			left: rect.left + scrollLeft,
		})
	}, [openPopover])

	useLayoutEffect(() => {
		const handleEscKey = (e: KeyboardEvent) => {
			if(e.key === "Escape" && !document.querySelector(keepOpenSelector)) {
				closePopover()
			}
		}
		document.addEventListener("keydown", handleEscKey)

		return () => {
			document.removeEventListener("keydown", handleEscKey)
		}
	}, [closePopover])

	const pagePadding = 28

	const constrainToViewport = useCallback(() => {
		if(!popoverRef.current || !clickedElement) return
		if(!clickedElement.isConnected) return

		const popoverRect = popoverRef.current.getBoundingClientRect()
		const viewportWidth = window.innerWidth
		const viewportHeight = window.innerHeight
		const scrollTop = window.scrollY || document.documentElement.scrollTop
		const scrollLeft = window.scrollX || document.documentElement.scrollLeft

		const viewportTop = scrollTop + pagePadding
		const viewportBottom = scrollTop + viewportHeight - pagePadding
		const viewportLeft = scrollLeft + pagePadding
		const viewportRight = scrollLeft + viewportWidth - pagePadding

		const elementRect = clickedElement.getBoundingClientRect()
		const isTimeGrid = clickedElement.closest('[data-calendar-view="time-grid"]') !== null

		const topAlignTop = elementRect.top + scrollTop
		const bottomAlignBottom = elementRect.bottom + scrollTop + 5
		const topAlignBottom = elementRect.top + scrollTop - popoverRect.height - 5

		let top: number

		if(isTimeGrid) {
			if(topAlignTop + popoverRect.height <= viewportBottom) {
				top = topAlignTop
			} else {
				top = bottomAlignBottom
			}
		} else {
			if(bottomAlignBottom + popoverRect.height <= viewportBottom) {
				top = bottomAlignBottom
			} else {
				top = topAlignBottom
			}
		}

		top = Math.max(viewportTop, Math.min(top, viewportBottom - popoverRect.height))

		let left = elementRect.left + (elementRect.width / 2) - (popoverRect.width / 2) + scrollLeft
		left = Math.max(viewportLeft, Math.min(left, viewportRight - popoverRect.width))

		setPopoverPosition((prev) =>
			(prev.top !== top || prev.left !== left) ? { top, left } : prev
		)
	}, [clickedElement])

	useLayoutEffect(() => {
		if(!opened || !clickedElement) return
		constrainToViewport()
	}, [opened, clickedElement, constrainToViewport])

	useLayoutEffect(() => {
		if(!opened || !popoverRef.current) return
		const observer = new ResizeObserver(constrainToViewport)
		observer.observe(popoverRef.current)
		return () => observer.disconnect()
	}, [opened, constrainToViewport])

	return {
		popoverOpen: opened,
		target,
		popoverPosition,
		popoverRef,
		handleClick,
		close: closePopover,
	}
}
