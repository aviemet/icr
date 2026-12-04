import { describe, expect, it } from "vitest"

import { applicantJobTitleName } from "@/domains/Applicants/Table/filterApplicants"
import { employeeDepartmentName, employeeJobTitleName } from "@/domains/Employees/Table/filterEmployees"

const employee = (overrides: Partial<Schema.EmployeesIndex>) => overrides as Schema.EmployeesIndex

describe("employee job title lookups", () => {
	it("reads the job title name and its department", () => {
		const record = employee({ job_title: { name: "Attendant", department: { name: "Care" } } as Schema.EmployeesIndex["job_title"] })

		expect(employeeJobTitleName(record)).toBe("Attendant")
		expect(employeeDepartmentName(record)).toBe("Care")
	})

	it("falls back to empty strings when there is no job title", () => {
		const record = employee({})

		expect(employeeJobTitleName(record)).toBe("")
		expect(employeeDepartmentName(record)).toBe("")
	})
})

describe("applicantJobTitleName", () => {
	it("prefers the desired title over the current title", () => {
		const record = employee({
			desired_job_title: { name: "Nurse" } as Schema.EmployeesIndex["desired_job_title"],
			job_title: { name: "Attendant" } as Schema.EmployeesIndex["job_title"],
		})

		expect(applicantJobTitleName(record)).toBe("Nurse")
	})

	it("uses the current title when no title is desired and empty when neither exists", () => {
		expect(applicantJobTitleName(employee({ job_title: { name: "Attendant" } as Schema.EmployeesIndex["job_title"] }))).toBe("Attendant")
		expect(applicantJobTitleName(employee({}))).toBe("")
	})
})
