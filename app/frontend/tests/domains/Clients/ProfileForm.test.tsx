import { type Page } from "@inertiajs/core"
import { router } from "@inertiajs/react"
import { MantineProvider } from "@mantine/core"
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { ClientProfileForm } from "@/domains/Clients/Profile/Form"
import { Routes } from "@/lib"
import { theme } from "@/lib/theme"

const canUpdateState = { value: true }

function inertiaPage(): Page {
	return {
		component: "Clients/Show",
		props: { errors: {} },
		url: "/clients/beulah-murphy?tab=profile",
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

const recordedAt = new Date("2024-01-01")

function buildClient(): Schema.ClientsShow {
	return {
		id: "client-1",
		slug: "beulah-murphy",
		name: "Beulah Murphy",
		full_name: "Beulah Murphy",
		first_name: "Beulah",
		last_name: "Murphy",
		person_id: "person-1",
		person: {
			id: "person-1",
			agency_role: "client",
			contact: {
				id: "contact-1",
				addresses: [],
				contactable_id: "person-1",
				contactable_type: "Person",
				created_at: recordedAt,
				emails: [],
				phones: [],
				updated_at: recordedAt,
			},
			created_at: recordedAt,
			first_name: "Beulah",
			invitation_pending: false,
			last_name: "Murphy",
			login_enabled: false,
			middle_name: "Anne",
			name: "Beulah Murphy",
			nick_name: "Bea",
			slug: "beulah-murphy",
			updated_at: recordedAt,
			dob: "1990-03-28",
		},
		number: "GSMF2B0N",
		uci_number: "4561400",
		referral_label: "Regional Center of the East Bay",
		regional_center_id: "rc-1",
		medi_cal_number: "949483670",
		ihss_authorized_hours: 80,
		ihss_notes: "IHSS coordinated with attendant schedule.",
		requires_24_hour_coverage: true,
		preferred_hospital: "Highland Hospital",
		preferred_language: "en",
		communication_notes: "Prefers plain language.",
		active_allergies_count: 0,
		active_prescriptions_count: 0,
		incident_reports_count: 0,
		emergency_contacts_count: 0,
		current_attendants: [],
		current_manager: {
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
		},
		household: {
			id: "hh-1",
			clients: [],
			created_at: recordedAt,
			name: "Murphy Home",
			slug: "murphy-home",
			updated_at: recordedAt,
		},
		allergies: [],
		clients_attendants: [],
		clients_managers: [],
		clients_trainings: [],
		color_mappings: {},
		custom_attendant_colors: false,
		compliance_form_submissions: [],
		created_at: recordedAt,
		diagnoses: [],
		doctors: [],
		doctors_clients: [],
		documents: [],
		enrollments: [],
		hospital_visits: [],
		images: [],
		incident_reports: [],
		life_detail: {
			id: "life-1",
			client_id: "client-1",
			created_at: recordedAt,
			updated_at: recordedAt,
			adls: "Needs support with meal prep.",
			adaptive_supports: "Uses visual schedules.",
			behavior_supports: "Redirect when escalated.",
			routines: "Morning coffee, evening walk.",
			risk_flags: "Elopement risk in unfamiliar settings.",
		},
		links: [],
		prescriptions: [],
		support_contacts: [],
		shift_templates: [],
		updated_at: recordedAt,
	}
}

describe("ClientProfileForm", () => {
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
				<ClientProfileForm client={ buildClient() } />
			</MantineProvider>,
		)

		expect(screen.queryByRole("button", { name: "Edit" })).not.toBeInTheDocument()
		expect(screen.getByText("Beulah")).toBeInTheDocument()
		expect(screen.queryByLabelText("First Name")).not.toBeInTheDocument()
		expect(screen.queryByLabelText("Monthly Authorized Hours")).not.toBeInTheDocument()

		await user.click(screen.getByRole("button", { name: "Edit Basic Info" }))

		expect(screen.getByLabelText("First Name")).toHaveValue("Beulah")
		expect(screen.queryByLabelText("Monthly Authorized Hours")).not.toBeInTheDocument()
		expect(screen.getByText("80")).toBeInTheDocument()

		await user.click(screen.getByRole("button", { name: "Edit In-Home Supportive Services" }))

		expect(screen.getByLabelText("Monthly Authorized Hours")).toHaveValue("80")
		expect(screen.queryByLabelText("First Name")).not.toBeInTheDocument()
		expect(screen.getByText("Beulah")).toBeInTheDocument()
	})

	it("submits only the opened panel fields to the client profile update", async () => {
		const user = userEvent.setup()
		const put = vi.spyOn(router, "put").mockImplementation((_url, _data, options) => {
			options?.onSuccess?.(inertiaPage())
		})

		render(
			<MantineProvider theme={ theme }>
				<ClientProfileForm client={ buildClient() } />
			</MantineProvider>,
		)

		await user.click(screen.getByRole("button", { name: "Edit Basic Info" }))
		await user.clear(screen.getByLabelText("First Name"))
		await user.type(screen.getByLabelText("First Name"), "Bea")

		const form = screen.getByRole("button", { name: "Save Profile" }).closest("form")
		expect(form).not.toBeNull()
		if(form) fireEvent.submit(form)

		await waitFor(() => {
			expect(put).toHaveBeenCalled()
		})

		expect(put.mock.calls[0]?.[0]).toBe(Routes.client("beulah-murphy"))
		expect(put.mock.calls[0]?.[1]).toEqual({
			tab: "profile",
			client: {
				number: "GSMF2B0N",
				person_attributes: {
					id: "person-1",
					first_name: "Bea",
					middle_name: "Anne",
					last_name: "Murphy",
					nick_name: "Bea",
					dob: "1990-03-28",
				},
			},
		})
		expect(screen.queryByLabelText("First Name")).not.toBeInTheDocument()
		expect(screen.getByText("Beulah")).toBeInTheDocument()
	})

	it("hides panel edit controls when the viewer cannot update", () => {
		canUpdateState.value = false

		render(
			<MantineProvider theme={ theme }>
				<ClientProfileForm client={ buildClient() } />
			</MantineProvider>,
		)

		expect(screen.queryByRole("button", { name: "Edit Basic Info" })).not.toBeInTheDocument()
		expect(screen.queryByLabelText("First Name")).not.toBeInTheDocument()
		expect(screen.getByText("Beulah")).toBeInTheDocument()
	})
})
