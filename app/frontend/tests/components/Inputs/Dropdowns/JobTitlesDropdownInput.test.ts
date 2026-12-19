import { describe, expect, it } from "vitest"

import { groupJobTitlesByDepartment } from "@/components/Inputs/Dropdowns/JobTitlesDropdownInput"

describe("groupJobTitlesByDepartment", () => {
	it("groups job titles by department name sorted alphabetically with ungrouped last", () => {
		const options = groupJobTitlesByDepartment([
			{ id: "1", slug: "attendant", name: "Attendant", department_name: "Hourly" } as Schema.EmployeeJobTitlesOptions,
			{ id: "2", slug: "director", name: "Director", department_name: "Executive" } as Schema.EmployeeJobTitlesOptions,
			{ id: "3", slug: "facilitator", name: "Facilitator", department_name: "Administrative" } as Schema.EmployeeJobTitlesOptions,
			{ id: "4", slug: "lead-attendant", name: "Lead Attendant", department_name: "Hourly" } as Schema.EmployeeJobTitlesOptions,
			{ id: "5", slug: "contractor", name: "Contractor" } as Schema.EmployeeJobTitlesOptions,
		])

		expect(options).toEqual([
			{
				group: "Administrative",
				items: [{ label: "Facilitator", value: "3" }],
			},
			{
				group: "Executive",
				items: [{ label: "Director", value: "2" }],
			},
			{
				group: "Hourly",
				items: [
					{ label: "Attendant", value: "1" },
					{ label: "Lead Attendant", value: "4" },
				],
			},
			{
				group: "Other",
				items: [{ label: "Contractor", value: "5" }],
			},
		])
	})

	it("orders groups and items by custom positions with alphabetical tie-breakers", () => {
		const options = groupJobTitlesByDepartment([
			{ id: "1", slug: "lead-attendant", name: "Lead Attendant", department_name: "Hourly", department_position: 30, position: 20 } as Schema.EmployeeJobTitlesOptions,
			{ id: "2", slug: "attendant", name: "Attendant", department_name: "Hourly", department_position: 30, position: 10 } as Schema.EmployeeJobTitlesOptions,
			{ id: "3", slug: "director", name: "Director", department_name: "Executive", department_position: 10, position: 5 } as Schema.EmployeeJobTitlesOptions,
			{ id: "4", slug: "coordinator", name: "Coordinator", department_name: "Administrative", department_position: 20, position: 5 } as Schema.EmployeeJobTitlesOptions,
			{ id: "5", slug: "contractor", name: "Contractor", position: 1 } as Schema.EmployeeJobTitlesOptions,
			{ id: "6", slug: "advisor", name: "Advisor", department_name: "Administrative", department_position: 20, position: 5 } as Schema.EmployeeJobTitlesOptions,
		])

		expect(options).toEqual([
			{
				group: "Executive",
				items: [{ label: "Director", value: "3" }],
			},
			{
				group: "Administrative",
				items: [
					{ label: "Advisor", value: "6" },
					{ label: "Coordinator", value: "4" },
				],
			},
			{
				group: "Hourly",
				items: [
					{ label: "Attendant", value: "2" },
					{ label: "Lead Attendant", value: "1" },
				],
			},
			{
				group: "Other",
				items: [{ label: "Contractor", value: "5" }],
			},
		])
	})

	it("returns an empty array when data is undefined", () => {
		expect(groupJobTitlesByDepartment(undefined)).toEqual([])
	})
})
