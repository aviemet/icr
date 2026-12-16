import { describe, expect, it } from "vitest"

import {
	employeeShowPath,
	employeeStatusPath,
	isPipelineStatus,
} from "@/domains/Employees/employeeRecordPaths"

describe("employeeRecordPaths", () => {
	it("routes pipeline statuses to applicants paths", () => {
		expect(isPipelineStatus("applicant")).toBe(true)
		expect(isPipelineStatus("offered")).toBe(true)
		expect(isPipelineStatus("employed")).toBe(false)

		expect(employeeShowPath({ slug: "ada", status: "applicant" })).toBe("/employees/applicants/ada")
		expect(employeeShowPath({ slug: "ada", status: "offered" }, "hiring")).toBe(
			"/employees/applicants/ada?tab=hiring",
		)
		expect(employeeStatusPath({ slug: "ada", status: "declined" })).toBe(
			"/employees/applicants/ada/status",
		)
	})

	it("routes workforce statuses to employees paths", () => {
		expect(employeeShowPath({ slug: "ada", status: "employed" })).toBe("/employees/ada")
		expect(employeeShowPath({ slug: "ada", status: "terminated" })).toBe("/employees/ada")
		expect(employeeStatusPath({ slug: "ada", status: "terminated" })).toBe("/employees/ada/status")
	})
})
