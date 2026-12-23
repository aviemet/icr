import React, { useCallback, useLayoutEffect, useRef, useState } from "react"

export interface PopoverSize {
	width: number
	height: number
}

interface UsePopoverSizeOptions {
	borderTopWidth: number
	onContentResize?: (dimensions: PopoverSize) => void
}

interface UsePopoverSizeReturn {
	contentRef: React.RefObject<HTMLDivElement | null>
	size: PopoverSize | null
	isResizing: boolean
	isFollowing: boolean
	handleSizeTransitionEnd: (event: React.TransitionEvent<HTMLDivElement>) => void
}

const shrinkDelayMs = 150
const followWindowMs = 50
const resizeFallbackMs = 250

export function usePopoverSize({
	borderTopWidth,
	onContentResize,
}: UsePopoverSizeOptions): UsePopoverSizeReturn {
	const [size, setSize] = useState<PopoverSize | null>(null)
	const [isResizing, setIsResizing] = useState(false)
	const [isFollowing, setIsFollowing] = useState(false)

	const contentRef = useRef<HTMLDivElement>(null)
	const sizeRef = useRef<PopoverSize | null>(null)
	const hasMeasuredRef = useRef(false)
	const lastMeasureTimeRef = useRef<number | null>(null)
	const resizeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
	const shrinkTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
	const followTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

	const clearResizeTimer = useCallback(() => {
		if(resizeTimerRef.current) {
			clearTimeout(resizeTimerRef.current)
			resizeTimerRef.current = null
		}
	}, [])

	const clearShrinkTimer = useCallback(() => {
		if(shrinkTimerRef.current) {
			clearTimeout(shrinkTimerRef.current)
			shrinkTimerRef.current = null
		}
	}, [])

	const clearFollowTimer = useCallback(() => {
		if(followTimerRef.current) {
			clearTimeout(followTimerRef.current)
			followTimerRef.current = null
		}
	}, [])

	const commitSize = useCallback((nextSize: PopoverSize, animate: boolean) => {
		const previous = sizeRef.current
		if(previous && previous.width === nextSize.width && previous.height === nextSize.height) {
			return
		}

		const isSubsequent = hasMeasuredRef.current
		hasMeasuredRef.current = true
		sizeRef.current = nextSize
		setSize(nextSize)

		if(isSubsequent && animate) {
			setIsResizing(true)
			clearResizeTimer()
			resizeTimerRef.current = setTimeout(() => {
				setIsResizing(false)
				resizeTimerRef.current = null
			}, resizeFallbackMs)
		} else {
			clearResizeTimer()
			setIsResizing(false)
		}

		onContentResize?.({
			width: nextSize.width,
			height: nextSize.height + borderTopWidth,
		})
	}, [borderTopWidth, clearResizeTimer, onContentResize])

	const measureContent = useCallback(() => {
		const element = contentRef.current
		if(!element) return

		const width = element.offsetWidth
		const height = element.offsetHeight
		if(width === 0 && height === 0) return

		const nextSize = { width, height }
		const now = performance.now()
		const previousTimestamp = lastMeasureTimeRef.current
		lastMeasureTimeRef.current = now

		const isRapid = previousTimestamp !== null && (now - previousTimestamp) <= followWindowMs
		if(isRapid) {
			clearShrinkTimer()
			setIsFollowing(true)
			clearFollowTimer()
			followTimerRef.current = setTimeout(() => {
				setIsFollowing(false)
				followTimerRef.current = null
			}, followWindowMs)
			commitSize(nextSize, false)
			return
		}

		const current = sizeRef.current
		if(!current || width > current.width || height > current.height) {
			clearShrinkTimer()
			commitSize(nextSize, true)
			return
		}

		if(width === current.width && height === current.height) {
			clearShrinkTimer()
			return
		}

		clearShrinkTimer()
		shrinkTimerRef.current = setTimeout(() => {
			shrinkTimerRef.current = null
			commitSize(nextSize, true)
		}, shrinkDelayMs)
	}, [clearFollowTimer, clearShrinkTimer, commitSize])

	useLayoutEffect(() => {
		measureContent()

		const element = contentRef.current
		if(!element) return

		const observer = new ResizeObserver(measureContent)
		observer.observe(element)

		return () => {
			observer.disconnect()
			clearResizeTimer()
			clearShrinkTimer()
			clearFollowTimer()
		}
	}, [measureContent, clearResizeTimer, clearShrinkTimer, clearFollowTimer])

	const handleSizeTransitionEnd = useCallback((event: React.TransitionEvent<HTMLDivElement>) => {
		if(event.target !== event.currentTarget) return
		if(event.propertyName !== "width" && event.propertyName !== "height") return

		clearResizeTimer()
		setIsResizing(false)
	}, [clearResizeTimer])

	return {
		contentRef,
		size,
		isResizing,
		isFollowing,
		handleSizeTransitionEnd,
	}
}
