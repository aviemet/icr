import { MantineProvider } from "@mantine/core"
import { cleanup, render, waitFor } from "@testing-library/react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { Form } from "@/components/Form"
import { Inputs } from "@/domains/Employees/Form/Inputs"
import { theme } from "@/lib/theme"

vi.mock("@/components/Inputs/Dropdowns", () => ({
	JobTitlesDropdown: ({ name, label }: { name: string, label?: string }) => (
		<label>
			{ label || "Job Title" }
			<input name={ name } />
		</label>
	),
}))

vi.mock("@/components/RichTextEditor", () => ({
	RichTextEditor: ({ children, onChange }: { children?: string, onChange?: (value: string) => void }) => (
		<textarea
			aria-label="rich-text"
			defaultValue={ children }
			onChange={ (event) => onChange?.(event.target.value) }
		/>
	),
}))

vi.mock("react-i18next", () => ({
	useTranslation: () => ({
		t: (key: string) => key,
	}),
}))

function buildEmployee(overrides: Partial<Schema.EmployeesFormData> = {}): Schema.EmployeesFormData {
	return {
		status: "applicant",
		eligible_for_hire: true,
		first_name: "",
		full_name: "",
		last_name: "",
		name: "",
		person: { id: "person-1" } as Schema.Person,
		person_id: "person-1",
		job_title: {} as Schema.EmployeeJobTitle,
		color_mappings: {},
		...overrides,
		overtime_policy: overrides.overtime_policy ?? "standard",
	}
}

function renderInputs(employee: Schema.EmployeesFormData) {
	return render(
		<MantineProvider theme={ theme }>
			<Form
				action="/employees"
				method="post"
				initialData={ { employee } }
			>
				<Inputs employee={ employee } />
			</Form>
		</MantineProvider>,
	)
}

describe("Employee Form Inputs", () => {
	beforeEach(() => {
		cleanup()
		Object.defineProperty(window, "matchMedia", {
			writable: true,
			value: () => ({
				matches: false,
				media: "",
				onchange: null,
				addListener: () => {},
				removeListener: () => {},
				addEventListener: () => {},
				removeEventListener: () => {},
				dispatchEvent: () => false,
			}),
		})
	})

	it("shows application fields and hides login email for applicants", async () => {
		const { container } = renderInputs(buildEmployee({ status: "applicant" }))

		await waitFor(() => {
			expect(container.querySelector('[name="employee.application_source"]')).toBeTruthy()
		})
		expect(container.querySelector('[name="employee.number"]')).toBeNull()
		expect(container.querySelector('[name="login.login_email"]')).toBeNull()
	})

	it("shows employment start fields and login email for employed status", async () => {
		const { container } = renderInputs(buildEmployee({ status: "employed" }))

		await waitFor(() => {
			expect(container.querySelector('[name="employee.number"]')).toBeTruthy()
		})
		expect(container.querySelector('[name="employee.application_source"]')).toBeNull()
		expect(container.querySelector('[name="login.login_email"]')).toBeTruthy()
	})
})
