import { router } from "@inertiajs/react"
import { MantineProvider } from "@mantine/core"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { EmergencyPlanForm } from "@/domains/Clients/EmergencyPlan/EmergencyPlanForm"
import { theme } from "@/lib/theme"

vi.mock("react-i18next", () => ({
	useTranslation: () => ({
		t: (key: string) => key,
	}),
	initReactI18next: { type: "3rdParty", init: () => {} },
}))

vi.mock("@/queries", () => ({
	useGetEmployeesAsOptions: () => ({
		data: [],
		isStale: false,
		refetch: vi.fn(),
	}),
}))

const recordedAt = new Date("2024-01-01")

function buildPerson(id: string, name: string): Schema.PeopleShow {
	return {
		id,
		agency_role: "client",
		contact: {
			id: `${id}-contact`,
			addresses: [],
			contactable_id: id,
			contactable_type: "Person",
			created_at: recordedAt,
			emails: [],
			phones: [],
			updated_at: recordedAt,
		},
		created_at: recordedAt,
		first_name: name,
		invitation_pending: false,
		login_enabled: false,
		name,
		slug: id,
		updated_at: recordedAt,
	}
}

function buildEmployee(): Schema.EmployeesPersisted {
	return {
		id: "mgr-1",
		color_mappings: {},
		created_at: recordedAt,
		desired_compensation_currency: "USD",
		desired_compensation_period: "hourly",
		eligible_for_hire: true,
		first_name: "Lead",
		full_name: "Lead Manager",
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
		last_name: "Manager",
		name: "Lead Manager",
		overtime_policy: "standard",
		person: {
			id: "p-mgr",
			agency_role: "employee",
			created_at: recordedAt,
			invitation_pending: false,
			login_enabled: true,
			name: "Lead Manager",
			slug: "lead-mgr-person",
			updated_at: recordedAt,
		},
		person_id: "p-mgr",
		slug: "lead-mgr",
		status: "employed",
		updated_at: recordedAt,
	}
}

function buildClient(): Schema.ClientsShow {
	return {
		id: "client-1",
		slug: "maria-santos",
		name: "Maria Santos",
		full_name: "Maria Santos",
		first_name: "Maria",
		last_name: "Santos",
		person_id: "person-1",
		person: buildPerson("person-1", "Maria Santos"),
		active_allergies_count: 0,
		active_prescriptions_count: 0,
		allergies: [],
		clients_attendants: [],
		clients_managers: [],
		clients_trainings: [],
		color_mappings: {},
		custom_attendant_colors: false,
		requires_24_hour_coverage: true,
		compliance_form_submissions: [],
		created_at: recordedAt,
		current_attendants: [],
		current_manager: buildEmployee(),
		diagnoses: [],
		doctors: [],
		doctors_clients: [],
		documents: [],
		emergency_contacts_count: 1,
		enrollments: [],
		hospital_visits: [],
		household: {
			id: "hh-1",
			clients: [],
			created_at: recordedAt,
			name: "Santos Home",
			slug: "santos-home",
			updated_at: recordedAt,
		},
		images: [],
		incident_reports: [],
		incident_reports_count: 0,
		life_detail: {
			id: "life-1",
			client_id: "client-1",
			created_at: recordedAt,
			updated_at: recordedAt,
		},
		links: [],
		prescriptions: [],
		shift_templates: [],
		support_contacts: [
			{
				id: "sc-1",
				client_id: "client-1",
				name: "Pat Guardian",
				relationship: "guardian",
				is_emergency: true,
				priority: 1,
				created_at: recordedAt,
				updated_at: recordedAt,
				person: buildPerson("p-sc", "Pat Guardian"),
			},
		],
		updated_at: recordedAt,
		emergency_plan: {
			id: "plan-1",
			client_id: "client-1",
			emergency_contact_1_id: "sc-1",
			include_office_emergency_number: true,
			quarterly_review_months: [1],
			created_at: recordedAt,
			updated_at: recordedAt,
			responses: [
				{
					id: "resp-1",
					emergency_plan_id: "plan-1",
					kind: "fire",
					description: "Exit through the front door.",
					position: 0,
					created_at: recordedAt,
					updated_at: recordedAt,
				},
			],
		},
	}
}

describe("EmergencyPlanForm", () => {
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

	afterEach(() => {
		vi.restoreAllMocks()
	})

	it("submits the selected emergency contact and nested response fields", async () => {
		const put = vi.spyOn(router, "put").mockImplementation(() => {})
		const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })

		render(
			<QueryClientProvider client={ queryClient }>
				<MantineProvider theme={ theme }>
					<EmergencyPlanForm client={ buildClient() } />
				</MantineProvider>
			</QueryClientProvider>,
		)

		const form = screen.getByRole("button", { name: "views.clients.show.emergency.save" }).closest("form")
		expect(form).not.toBeNull()
		if(form) fireEvent.submit(form)

		await waitFor(() => {
			expect(put).toHaveBeenCalled()
		})

		const payload = put.mock.calls[0]?.[1]
		expect(payload).toEqual(expect.objectContaining({
			emergency_plan: expect.objectContaining({
				emergency_contact_1_id: "sc-1",
				responses_attributes: expect.arrayContaining([
					expect.objectContaining({
						kind: "fire",
						description: "Exit through the front door.",
					}),
				]),
			}),
		}))
	})
})
