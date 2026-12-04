import { renderHook, fireEvent } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"

import { useClickAwayListener } from "@/lib/hooks/useClickAwayListener"

describe("useClickAwayListener", () => {
	const inside = document.createElement("div")
	const outside = document.createElement("div")

	afterEach(() => {
		document.body.innerHTML = ""
	})

	const setup = () => {
		document.body.append(inside, outside)
		const callback = vi.fn()
		const { result } = renderHook(() => useClickAwayListener({ current: inside }, callback))
		return { callback, ...result.current }
	}

	it("ignores clicks inside the element", () => {
		const { callback, startClickListener, cancelClickListener } = setup()

		startClickListener()
		fireEvent.click(inside)

		expect(callback).not.toHaveBeenCalled()
		cancelClickListener()
	})

	it("calls back once on an outside click and stops listening afterwards", () => {
		const { callback, startClickListener } = setup()

		startClickListener()
		fireEvent.click(outside)
		fireEvent.click(outside)

		expect(callback).toHaveBeenCalledTimes(1)
	})

	it("closes on Escape and ignores other keys", () => {
		const { callback, startClickListener } = setup()

		startClickListener()
		fireEvent.keyDown(document, { key: "a" })
		expect(callback).not.toHaveBeenCalled()

		fireEvent.keyDown(document, { key: "Escape" })
		expect(callback).toHaveBeenCalledTimes(1)
	})
})
