import dayjs from "dayjs"
import relativeTime from "dayjs/plugin/relativeTime"
import { describe, it, expect } from "vitest"

import { currency, currencyInputFormat, datetime, number } from "@/lib/formatters"

dayjs.extend(relativeTime)

describe("currency", () => {
	it("formats number as USD by default", () => {
		expect(currency(1234.56)).toBe("$1,234.56")
	})

	it("accepts currency code", () => {
		expect(currency(100, "EUR")).toMatch(/\d+[,.]?\d*\s*€|€\s*\d+[,.]?\d*/)
	})
})

describe("currencyInputFormat", () => {
	it("returns en-US separators and symbol for USD", () => {
		expect(currencyInputFormat("en-US", "USD")).toEqual({
			decimalSeparator: ".",
			thousandSeparator: ",",
			currencySymbol: "$",
			decimalScale: 2,
		})
	})

	it("returns de-DE separators for EUR", () => {
		const format = currencyInputFormat("de-DE", "EUR")
		expect(format.decimalSeparator).toBe(",")
		expect(format.thousandSeparator).toBe(".")
		expect(format.currencySymbol).toBe("€")
		expect(format.decimalScale).toBe(2)
	})
})

describe("number", () => {
	it("reads serializer decimal strings as finite numbers", () => {
		expect(number.finite("80.0")).toBe(80)
		expect(number.finite(80)).toBe(80)
		expect(number.finite(null)).toBeNull()
		expect(number.finite("")).toBeNull()
	})

	it("formats serializer decimal strings with the lib decimal digits", () => {
		expect(number.decimal("80.0", 2)).toBe("80.00")
	})
})

describe("datetime", () => {
	const jan1 = new Date("2024-01-15T14:30:00")

	it("dateShort formats as M/DD/YY", () => {
		expect(datetime.dateShort(jan1)).toBe("1/15/24")
	})

	it("dateEnglish formats as MM/DD/YYYY", () => {
		expect(datetime.dateEnglish(jan1)).toBe("01/15/2024")
	})

	it("dateUrl formats as YYYY-MM-DD", () => {
		expect(datetime.dateUrl(jan1)).toBe("2024-01-15")
	})

	it("accepts string date", () => {
		expect(datetime.dateUrl("2024-01-15")).toBe("2024-01-15")
	})

	it("timeLong formats with minutes and AM/PM", () => {
		expect(datetime.timeLong(jan1)).toBe("02:30 PM")
	})

	it("fromNow returns a relative past string", () => {
		const past = new Date(Date.now() - 60000)
		expect(datetime.fromNow(past)).toMatch(/ago/)
	})
})
