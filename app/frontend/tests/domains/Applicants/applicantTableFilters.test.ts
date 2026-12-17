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
			"hiring_states[]=declined&hiring_states[]=employed&hiring_states[]=withdrawn",
		)
		const filters = applicantFiltersFromServerValues(
			readServerTableFilters(params, applicantServerFilterFields),
		)

		expect(filters.hiringStates).toEqual(["declined", "withdrawn"])
	})

	it("omits hiring_states from the url when they match the default", () => {
		const url = new URL("http://example.test/employees/applicants?hiring_states[]=declined")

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
