import { describe, expect, it } from "vitest"

import { columnIsHidden, nextColumnHide } from "@/components/Table/columnVisibility"

describe("column visibility", () => {
	it("hides a default-hidden column until the user shows it", () => {
		const column = { accessor: "phone_number", defaultHidden: true }

		expect(columnIsHidden(column, {})).toBe(true)
		expect(columnIsHidden(column, { phone_number: false })).toBe(false)
		expect(columnIsHidden(column, { phone_number: true })).toBe(true)
	})

	it("shows a default column until the user hides it", () => {
		const column = { accessor: "status" }

		expect(columnIsHidden(column, {})).toBe(false)
		expect(columnIsHidden(column, { status: true })).toBe(true)
	})

	it("stores an explicit show for a default-hidden column and drops it when hidden again", () => {
		const column = { accessor: "phone_number", defaultHidden: true }

		expect(nextColumnHide(column, {})).toEqual({ phone_number: false })
		expect(nextColumnHide(column, { phone_number: false })).toEqual({})
	})

	it("stores a hide for a default column and drops it when shown again", () => {
		const column = { accessor: "status" }

		expect(nextColumnHide(column, {})).toEqual({ status: true })
		expect(nextColumnHide(column, { status: true, phone_number: false })).toEqual({
			phone_number: false,
		})
	})
})
