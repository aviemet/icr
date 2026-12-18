import { describe, expect, it } from "vitest"

import { readServerTableFilters, writeServerTableFilters } from "@/components/Table/serverTableFilters"
import {
	applicantFiltersFromServerValues,
	applicantServerFilterFields,
} from "@/domains/Applicants/Table/applicantTableFilters"

describe("applicantServerFilterFields", () => {
	it("defaults hiring states to open and offered", () => {
		const values = readServerTableFilters(new URLSearchParams(), applicantServerFilterFields)
		const filters = applicantFiltersFromServerValues(values)

		expect(filters.hiringStates).toEqual(["open", "offered"])
	})

	it("keeps only known hiring states", () => {
		const params = new URLSearchParams(
			"hiring_states[]=closed&hiring_states[]=employed&hiring_states[]=offered",
		)
		const filters = applicantFiltersFromServerValues(
			readServerTableFilters(params, applicantServerFilterFields),
		)

		expect(filters.hiringStates).toEqual(["closed", "offered"])
	})

	it("omits hiring_states from the url when they match the default", () => {
		const url = new URL("http://example.test/employees/applicants?hiring_states[]=closed")

		writeServerTableFilters(url, applicantServerFilterFields, {
			first_name: "",
			last_name: "",
			job_title: "",
			job_titles: [],
			hiring_states: ["open", "offered"],
		})

		expect(url.searchParams.has("hiring_states[]")).toBe(false)
	})
})
