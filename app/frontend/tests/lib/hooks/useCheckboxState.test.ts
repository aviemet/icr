import { describe, expect, it } from "vitest"

import { useCheckboxState } from "@/lib/hooks/useCheckboxState"

describe("useCheckboxState", () => {
	it("is unchecked and determinate for an empty list", () => {
		expect(useCheckboxState(0, 0)).toEqual({ allChecked: false, indeterminate: false })
	})

	it("is unchecked and determinate when nothing is selected", () => {
		expect(useCheckboxState(5, 0)).toEqual({ allChecked: false, indeterminate: false })
	})

	it("is indeterminate when only some rows are selected", () => {
		expect(useCheckboxState(5, 2)).toEqual({ allChecked: false, indeterminate: true })
	})

	it("is checked and determinate when every row is selected", () => {
		expect(useCheckboxState(5, 5)).toEqual({ allChecked: true, indeterminate: false })
	})
})
