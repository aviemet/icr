import { type Page } from "@inertiajs/core"
import { router } from "@inertiajs/react"
import { MantineProvider } from "@mantine/core"
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { EmployeeProfileForm } from "@/domains/Employees/Profile/Form"
import { Routes } from "@/lib"
import { theme } from "@/lib/theme"

const canUpdateState = { value: true }

function inertiaPage(): Page {
	return {
		component: "Employees/Show",
		props: { errors: {} },
		url: "/employees/ada-lovelace?tab=profile",
		version: null,
		flash: {},
		rescuedProps: [],
		rememberedState: {},
	}
}

vi.mock("@/lib/hooks", async (importOriginal) => ({
	...await importOriginal<typeof import("@/lib/hooks")>(),
	useRecordCanUpdate: () => canUpdateState.value,
}))

vi.mock("@/components/Inputs/Dropdowns", () => ({
	JobTitlesDropdown: ({ name, label }: { name: string, label?: string }) => (
		<label>
			{ label || "Job Title" }
			<input name={ name } />
		</label>
	),
}))

function buildEmployee(): Schema.EmployeesShow {
	return {
		id: "employee-1",
		slug: "ada-lovelace",
		name: "Ada Lovelace",
		full_name: "Ada Lovelace",
		first_name: "Ada",
		last_name: "Lovelace",
		person_id: "person-1",
		person: {
			id: "person-1",
			agency_role: "employee",
			contact: {
				id: "contact-1",
				addresses: [],
				contactable_id: "person-1",
				contactable_type: "Person",
				created_at: new Date("2024-01-01"),
				emails: [],
				phones: [],
				updated_at: new Date("2024-01-01"),
			},
			created_at: new Date("2024-01-01"),
			first_name: "Ada",
			invitation_pending: false,
			last_name: "Lovelace",
			login_enabled: true,
			middle_name: "Augusta",
			name: "Ada Lovelace",
			nick_name: "Ada",
			slug: "ada-lovelace",
			updated_at: new Date("2024-01-01"),
			dob: "1815-12-10",
		},
		status: "employed",
		number: "EMP-100",
		color: "#336699",
		preferred_language: "en",
		communication_notes: "Prefers email.",
		active_at: new Date("2024-01-15"),
		assigned_clients_count: 0,
		incomplete_trainings_count: 0,
		expiring_credentials_count: 0,
		expiring_clearances_count: 0,
		emergency_contacts_count: 0,
		current_pay_period_id: "period-1",
		current_pay_period_slug: "2024-03-16",
		interviews: [],
		attended_clients: [],
		clearances: [],
		clients_attendants: [],
		clients_managers: [],
		color_mappings: {},
		created_at: new Date("2024-01-01"),
		credentials: [],
		desired_compensation_currency: "USD",
		desired_compensation_period: "hourly",
		documents: [],
		eligible_for_hire: true,
		employees_trainings: [],
		identifications: [],
		images: [],
		job_title: {
			id: "jt-1",
			name: "Caregiver",
			description: "Caregiver",
			department_id: "dept-1",
			department: {
				id: "dept-1",
				name: "Care",
			},
		},
		primary_manager: {
			id: "mgr-1",
			slug: "lead-mgr",
			name: "Lead Manager",
			full_name: "Lead Manager",
			first_name: "Lead",
			last_name: "Manager",
			person_id: "p-mgr",
			person: {
				id: "p-mgr",
				agency_role: "employee",
				created_at: new Date("2024-01-01"),
				invitation_pending: false,
				login_enabled: true,
				name: "Lead Manager",
				slug: "lead-mgr-person",
				updated_at: new Date("2024-01-01"),
			},
			status: "employed",
			color_mappings: {},
			created_at: new Date("2024-01-01"),
			desired_compensation_currency: "USD",
			desired_compensation_period: "hourly",
			eligible_for_hire: true,
			job_title: {
				id: "title-1",
				name: "Facilitator",
				description: "Facilitator",
				department_id: "dept-1",
				department: {
					id: "dept-1",
					name: "Care",
				},
			},
			overtime_policy: "standard",
			updated_at: new Date("2024-01-01"),
		},
		managed_clients: [],
		managers_employees_managers: [],
		offers: [],
		pay_rates: [],
		emergency_contacts: [],
		updated_at: new Date("2024-01-01"),
		overtime_policy: "standard",
	}
}

describe("EmployeeProfileForm", () => {
	beforeEach(() => {
		cleanup()
		canUpdateState.value = true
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

	afterEach(() => {
		vi.restoreAllMocks()
	})

	it("reveals inputs for one panel and leaves the other panels in view", async () => {
		const user = userEvent.setup()

		render(
			<MantineProvider theme={ theme }>
				<EmployeeProfileForm employee={ buildEmployee() } />
			</MantineProvider>,
		)

		expect(screen.getByText("Lovelace")).toBeInTheDocument()
		expect(screen.queryByLabelText("First Name")).not.toBeInTheDocument()

		await user.click(screen.getByRole("button", { name: "Edit Basic Info" }))

		expect(screen.getByLabelText("First Name")).toHaveValue("Ada")
		expect(screen.getByText("Caregiver")).toBeInTheDocument()

		await user.click(screen.getByRole("button", { name: "Edit Employment" }))

		expect(screen.queryByLabelText("First Name")).not.toBeInTheDocument()
		expect(screen.getByText("Lovelace")).toBeInTheDocument()
	})

	it("submits only the opened panel fields to the employee profile update", async () => {
		const user = userEvent.setup()
		const put = vi.spyOn(router, "put").mockImplementation((_url, _data, options) => {
			options?.onSuccess?.(inertiaPage())
		})

		render(
			<MantineProvider theme={ theme }>
				<EmployeeProfileForm employee={ buildEmployee() } />
			</MantineProvider>,
		)

		await user.click(screen.getByRole("button", { name: "Edit Basic Info" }))
		await user.clear(screen.getByLabelText("First Name"))
		await user.type(screen.getByLabelText("First Name"), "Ada B")

		const form = screen.getByRole("button", { name: "Save Profile" }).closest("form")
		expect(form).not.toBeNull()
		if(form) fireEvent.submit(form)

		await waitFor(() => {
			expect(put).toHaveBeenCalled()
		})

		expect(put.mock.calls[0]?.[0]).toBe(Routes.employee("ada-lovelace"))
		expect(put.mock.calls[0]?.[1]).toEqual({
			tab: "profile",
			employee: {
				number: "EMP-100",
				person_attributes: {
					id: "person-1",
					first_name: "Ada B",
					middle_name: "Augusta",
					last_name: "Lovelace",
					nick_name: "Ada",
					dob: "1815-12-10",
				},
			},
		})
		expect(screen.queryByLabelText("First Name")).not.toBeInTheDocument()
		expect(screen.getByText("Lovelace")).toBeInTheDocument()
	})

	it("hides panel edit controls when the viewer cannot update", () => {
		canUpdateState.value = false

		render(
			<MantineProvider theme={ theme }>
				<EmployeeProfileForm employee={ buildEmployee() } />
			</MantineProvider>,
		)

		expect(screen.queryByRole("button", { name: "Edit Basic Info" })).not.toBeInTheDocument()
		expect(screen.queryByLabelText("First Name")).not.toBeInTheDocument()
		expect(screen.getByText("Lovelace")).toBeInTheDocument()
	})
})
