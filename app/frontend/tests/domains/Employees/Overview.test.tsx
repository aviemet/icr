import { MantineProvider } from "@mantine/core"
import { ModalsProvider } from "@mantine/modals"
import { cleanup, render, screen } from "@testing-library/react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { EmployeeOverview } from "@/domains/Employees/Overview"
import { theme } from "@/lib/theme"

vi.mock("react-i18next", () => ({
	useTranslation: () => ({
		t: (key: string) => key,
	}),
	initReactI18next: { type: "3rdParty", init: () => {} },
}))

vi.mock("@inertiajs/react", () => ({
	Link: ({ children, href, ...props }: { children?: React.ReactNode, href: string }) => (
		<a href={ href } { ...props }>{ children }</a>
	),
}))

const canUpdateState = { value: false }

vi.mock("@/lib/hooks", async (importOriginal) => ({
	...await importOriginal<typeof import("@/lib/hooks")>(),
	useRecordCanUpdate: () => canUpdateState.value,
}))

function buildEmployee(overrides: Partial<Schema.EmployeesShow> = {}): Schema.EmployeesShow {
	return {
		id: "employee-1",
		slug: "ada-lovelace",
		name: "Ada Lovelace",
		full_name: "Ada Lovelace",
		first_name: "Ada",
		last_name: "Lovelace",
		person_id: "person-1",
		person: { id: "person-1", name: "Ada Lovelace" } as Schema.PeopleShow,
		status: "employed",
		assigned_clients_count: 2,
		incomplete_trainings_count: 1,
		expiring_credentials_count: 0,
		expiring_clearances_count: 1,
		emergency_contacts_count: 1,
		current_pay_period_id: "period-1",
		current_pay_period_slug: "2024-03-16",
		primary_manager: {
			id: "mgr-1",
			slug: "lead-mgr",
			name: "Lead Manager",
			person: { id: "p-mgr", name: "Lead Manager" },
		} as Schema.EmployeesPersisted,
		interviews: [],
		attended_clients: [],
		clearances: [],
		clients_attendants: [],
		clients_managers: [],
		color_mappings: {},
		created_at: new Date("2024-01-01"),
		credentials: [],
		documents: [],
		eligible_for_hire: true,
		employees_trainings: [],
		identifications: [],
		images: [],
		job_title: { id: "jt-1", name: "Caregiver" } as Schema.EmployeeJobTitle,
		managed_clients: [],
		managers_employees_managers: [],
		offers: [],
		emergency_contacts: [],
		updated_at: new Date("2024-01-01"),
		matching_tags: [],
		...overrides,
		overtime_policy: overrides.overtime_policy ?? "standard",
	}
}

describe("EmployeeOverview", () => {
	beforeEach(() => {
		cleanup()
		canUpdateState.value = false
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

	it("renders assignment data and quick action links", () => {
		render(
			<MantineProvider theme={ theme }>
				<ModalsProvider>
					<EmployeeOverview employee={ buildEmployee() } />
				</ModalsProvider>
			</MantineProvider>,
		)

		expect(screen.getByRole("link", { name: /Lead Manager/ })).toHaveAttribute(
			"href",
			"/employees/lead-mgr",
		)
		expect(screen.getByRole("link", { name: /views.employees.show.overview.assigned_clients/ })).toHaveAttribute(
			"href",
			"/employees/ada-lovelace?tab=assignments",
		)
		expect(screen.getByRole("link", { name: /views.employees.show.overview.payroll_review/ })).toHaveAttribute(
			"href",
			"/payroll/periods/2024-03-16/employees/ada-lovelace",
		)
	})

	it("hides payroll review and schedule for non-employed statuses", () => {
		render(
			<MantineProvider theme={ theme }>
				<ModalsProvider>
					<EmployeeOverview
						employee={ buildEmployee({
							status: "terminated",
							current_pay_period_id: "period-1",
							current_pay_period_slug: "2024-03-16",
							inactive_at: new Date("2024-06-01"),
							termination_reason: "Resigned",
						}) }
					/>
				</ModalsProvider>
			</MantineProvider>,
		)

		expect(screen.getByText("views.employees.former_employee.title")).toBeInTheDocument()
		expect(screen.queryByRole("link", { name: /views.employees.show.overview.payroll_review/ })).not.toBeInTheDocument()
	})

	it("shows the ineligible-for-hire banner when marked", () => {
		render(
			<MantineProvider theme={ theme }>
				<ModalsProvider>
					<EmployeeOverview
						employee={ buildEmployee({
							eligible_for_hire: false,
							ineligibility_reason: "NCNS",
						}) }
					/>
				</ModalsProvider>
			</MantineProvider>,
		)

		expect(screen.getByText("views.employees.ineligible_for_hire.title")).toBeInTheDocument()
	})

	it("shows a pending termination cancel action", () => {
		canUpdateState.value = true

		render(
			<MantineProvider theme={ theme }>
				<ModalsProvider>
					<EmployeeOverview
						employee={ buildEmployee({
							pending_termination_at: new Date("2026-04-20T23:59:59Z"),
						}) }
					/>
				</ModalsProvider>
			</MantineProvider>,
		)

		expect(screen.getByRole("button", { name: "views.employees.pending_termination.cancel" })).toBeInTheDocument()
	})

	it("shows invite to log in link only when viewer can invite and employee has no user", () => {
		const employeeWithoutUser = buildEmployee()
		employeeWithoutUser.person = {
			...employeeWithoutUser.person,
			slug: "ada-lovelace",
			user_id: undefined,
		}

		render(
			<MantineProvider theme={ theme }>
				<ModalsProvider>
					<EmployeeOverview employee={ employeeWithoutUser } canInviteLogin />
				</ModalsProvider>
			</MantineProvider>,
		)

		expect(screen.getByRole("link", { name: /views.employees.show.overview.invite_login/ })).toHaveAttribute(
			"href",
			"/settings/people/ada-lovelace",
		)
	})
})
