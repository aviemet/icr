import { renderHook } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"

import { useInit } from "@/lib/hooks/useInit"

describe("useInit", () => {
	it("runs effect cleanup on unmount", () => {
		const cleanup = vi.fn()
		const callback = vi.fn(() => cleanup)

		const { unmount } = renderHook(() => useInit(callback))

		expect(callback).toHaveBeenCalledTimes(1)

		unmount()

		expect(cleanup).toHaveBeenCalledTimes(1)
	})
})
