import { renderHook } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { useCurrency } from "@/lib/hooks/useCurrency"

describe("useCurrency", () => {
	it("formats a plain number in the default currency", () => {
		const { result } = renderHook(() => useCurrency({ amount: 12.5 }))
		const [value, formatter] = result.current

		expect(value).toBe(12.5)
		expect(formatter.format(value)).toBe("$12.50")
	})

	it("takes amount and currency from a Money value", () => {
		const { result } = renderHook(() => useCurrency({
			amount: { amount: 1999.99, cents: 199999, currency_iso: "EUR" },
			locale: "en-US",
		}))
		const [value, formatter] = result.current

		expect(value).toBe(1999.99)
		expect(formatter.format(value)).toBe("€1,999.99")
	})

	it("treats null as zero", () => {
		const { result } = renderHook(() => useCurrency({ amount: null }))

		expect(result.current[0]).toBe(0)
		expect(result.current[1].format(result.current[0])).toBe("$0.00")
	})
})
