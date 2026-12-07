import { describe, expect, it } from "vitest"

import {
	BRAND_COLOR_MAX_LIGHTNESS,
	BRAND_COLOR_MIN_LIGHTNESS,
	DEFAULT_BRAND_COLOR,
	clampBrandColor,
	hexToHsl,
	hslToHex,
	isValidBrandColor,
	normalizeColor,
	resolveColor,
} from "@/lib/brandColor"

describe("resolveColor", () => {
	it("normalizes legacy and pasted values and falls back to the default for garbage", () => {
		expect(resolveColor("rgb(51, 102, 153)", false)).toBe("#336699")
		expect(resolveColor("336699", false)).toBe("#336699")
		expect(resolveColor("garbage", false)).toBe(DEFAULT_BRAND_COLOR)
	})

	it("clamps lightness only when restricted", () => {
		expect(resolveColor("#ffffff", false)).toBe("#ffffff")
		expect(hexToHsl(resolveColor("#ffffff", true))!.l).toBeLessThanOrEqual(BRAND_COLOR_MAX_LIGHTNESS + 0.01)
	})
})

describe("normalizeColor", () => {
	it("accepts pasted hex with or without the hash, short form, whitespace and uppercase", () => {
		expect(normalizeColor("#336699")).toBe("#336699")
		expect(normalizeColor("336699")).toBe("#336699")
		expect(normalizeColor("  #369  ")).toBe("#336699")
		expect(normalizeColor("#ABCDEF")).toBe("#abcdef")
	})

	it("converts legacy rgb and rgba strings", () => {
		expect(normalizeColor("rgb(51, 102, 153)")).toBe("#336699")
		expect(normalizeColor("rgba(51,102,153,0.5)")).toBe("#336699")
	})

	it("rejects malformed input and out-of-range channels", () => {
		expect(normalizeColor("")).toBeNull()
		expect(normalizeColor("#12345")).toBeNull()
		expect(normalizeColor("blue")).toBeNull()
		expect(normalizeColor("rgb(300, 0, 0)")).toBeNull()
	})
})

describe("hexToHsl", () => {
	it("parses six and three digit hex and rejects malformed input", () => {
		expect(hexToHsl("#ff0000")).toEqual({ h: 0, s: 1, l: 0.5 })
		expect(hexToHsl("#f00")).toEqual(hexToHsl("#ff0000"))
		expect(hexToHsl("not-a-color")).toBeNull()
		expect(hexToHsl("#12345")).toBeNull()
	})

	it("reports zero saturation for greys", () => {
		expect(hexToHsl("#808080")).toMatchObject({ h: 0, s: 0 })
	})
})

describe("hslToHex", () => {
	it("round trips through hexToHsl", () => {
		const hsl = hexToHsl("#228be6")
		expect(hsl).not.toBeNull()
		expect(hslToHex(hsl!.h, hsl!.s, hsl!.l)).toBe("#228be6")
	})

	it("wraps negative and over-range hues", () => {
		expect(hslToHex(-120, 1, 0.5)).toBe(hslToHex(240, 1, 0.5))
		expect(hslToHex(480, 1, 0.5)).toBe(hslToHex(120, 1, 0.5))
	})
})

describe("clampBrandColor", () => {
	it("pulls too-light and too-dark colors into the allowed lightness band", () => {
		const light = hexToHsl(clampBrandColor("#ffe5e5"))!
		const dark = hexToHsl(clampBrandColor("#220000"))!

		expect(light.l).toBeLessThanOrEqual(BRAND_COLOR_MAX_LIGHTNESS + 0.01)
		expect(dark.l).toBeGreaterThanOrEqual(BRAND_COLOR_MIN_LIGHTNESS - 0.01)
	})

	it("leaves an in-band color unchanged and falls back to the default for invalid input", () => {
		expect(clampBrandColor("#228be6")).toBe("#228be6")
		expect(clampBrandColor("nope")).toBe(DEFAULT_BRAND_COLOR)
	})
})

describe("isValidBrandColor", () => {
	it("accepts mid-lightness colors and rejects extremes and malformed values", () => {
		expect(isValidBrandColor("#228be6")).toBe(true)
		expect(isValidBrandColor("#ffffff")).toBe(false)
		expect(isValidBrandColor("#000000")).toBe(false)
		expect(isValidBrandColor("nope")).toBe(false)
	})
})
