import { act, renderHook } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { useBooleanToggle } from "@/lib/hooks/useBooleanToggle"

describe("useBooleanToggle", () => {
	it("flips the value when called without an argument", () => {
		const { result } = renderHook(() => useBooleanToggle(false))

		act(() => result.current[1]())
		expect(result.current[0]).toBe(true)

		act(() => result.current[1]())
		expect(result.current[0]).toBe(false)
	})

	it("sets the value explicitly and ignores a redundant explicit value", () => {
		const { result } = renderHook(() => useBooleanToggle(false))

		act(() => result.current[1](true))
		expect(result.current[0]).toBe(true)

		act(() => result.current[1](true))
		expect(result.current[0]).toBe(true)

		act(() => result.current[1](false))
		expect(result.current[0]).toBe(false)
	})
})
