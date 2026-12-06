import { describe, expect, it } from "vitest"

import { parseTitleMarkup, stripTitleMarkup } from "@/lib/titleMarkup"

describe("parseTitleMarkup", () => {
	it("returns one plain segment when no tags are present", () => {
		expect(parseTitleMarkup("9am - 5pm: Ada")).toEqual([
			{ text: "9am - 5pm: Ada", bold: false, italic: false, underline: false },
		])
	})

	it("applies bold, italic and underline to the tagged text only", () => {
		expect(parseTitleMarkup("[b]9am[/b] [i]Ada[/i] [u]Lovelace[/u]")).toEqual([
			{ text: "9am", bold: true, italic: false, underline: false },
			{ text: " ", bold: false, italic: false, underline: false },
			{ text: "Ada", bold: false, italic: true, underline: false },
			{ text: " ", bold: false, italic: false, underline: false },
			{ text: "Lovelace", bold: false, italic: false, underline: true },
		])
	})

	it("combines nested tags", () => {
		expect(parseTitleMarkup("[b][i]Ada[/i][/b]")).toEqual([
			{ text: "Ada", bold: true, italic: true, underline: false },
		])
	})

	it("leaves unclosed and unopened tags as literal text", () => {
		expect(stripTitleMarkup("[b]Ada")).toBe("[b]Ada")
		expect(stripTitleMarkup("Ada[/u]")).toBe("Ada[/u]")
	})
})

describe("stripTitleMarkup", () => {
	it("removes paired tags", () => {
		expect(stripTitleMarkup("[b]9am[/b] [u]Ada[/u]")).toBe("9am Ada")
	})
})
