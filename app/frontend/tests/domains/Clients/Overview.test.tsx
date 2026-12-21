import { MantineProvider } from "@mantine/core"
import { ModalsProvider } from "@mantine/modals"
import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { ClientOverview } from "@/domains/Clients/Overview"
import { theme } from "@/lib/theme"

vi.mock("react-i18next", () => ({
	useTranslation: () => ({
		t: (key: string, options?: Record<string, string | number>) => {
			if(key === "views.clients.show.overview.last_day") return `Last day ${options?.date ?? ""}`
			return key
		},
	}),
	initReactI18next: { type: "3rdParty", init: () => {} },
}))

vi.mock("@inertiajs/react", () => ({
	Link: ({ children, href, ...props }: { children?: React.ReactNode, href: string }) => (
		<a href={ href } { ...props }>{ children }</a>
	),
	router: {
		visit: vi.fn(),
		delete: vi.fn(),
	},
}))

vi.mock("@/lib/hooks", async (importOriginal) => ({
	...await importOriginal<typeof import("@/lib/hooks")>(),
	useRecordCanUpdate: () => true,
}))

function buildPhone(id: string, number: string): Schema.PhonesPersisted {
	return {
		id,
		number,
		category: {
			name: "Mobile",
			active: true,
			counts_toward_coverage: false,
			in_use: true,
			system: false,
		},
	}
}

function buildClient(overrides: Partial<Schema.ClientsShow> = {}): Schema.ClientsShow {
	return {
		id: "client-1",
		slug: "maria-santos",
		name: "Maria Santos",
		full_name: "Maria Santos",
		first_name: "Maria",
		last_name: "Santos",
		person_id: "person-1",
		person: {
			id: "person-1",
			name: "Maria Santos",
			first_name: "Maria",
			last_name: "Santos",
			contact: {
				id: "contact-1",
				addresses: [],
				emails: [],
				phones: [],
			},
		} as unknown as Schema.PeopleShow,
		active_allergies_count: 2,
		active_prescriptions_count: 1,
		incident_reports_count: 0,
		emergency_contacts_count: 1,
		uci_number: "UCI-9",
		referral_label: "North",
		regional_center_id: "rc-1",
		referred_by_other: undefined,
		ihss_authorized_hours: "40.0",
		current_manager: {
			id: "mgr-1",
			slug: "lead-mgr",
			name: "Lead Manager",
			person: { id: "p-mgr", name: "Lead Manager" },
		} as Schema.EmployeesPersisted,
		current_attendants: [
			{
				id: "att-1",
				slug: "aide-one",
				name: "Aide One",
				person: { id: "p-att", name: "Aide One" },
			} as Schema.EmployeesPersisted,
		],
		household: { id: "hh-1", slug: "santos-home", name: "Santos Home" } as Schema.HouseholdsPersisted,
		allergies: [],
		clients_attendants: [],
		clients_managers: [],
		clients_trainings: [],
		color_mappings: {},
		custom_attendant_colors: false,
		requires_24_hour_coverage: true,
		compliance_form_submissions: [],
		created_at: new Date("2024-01-01"),
		diagnoses: [],
		doctors: [],
		doctors_clients: [],
		documents: [],
		enrollments: [],
		hospital_visits: [],
		images: [],
		incident_reports: [],
		matching_tags: [],
		appointments: [],
		isps: [],
		service_logs: [],
		links: [],
		prescriptions: [],
		support_contacts: [],
		shift_templates: [],
		updated_at: new Date("2024-01-01"),
		...overrides,
	}
}

describe("ClientOverview", () => {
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

	it("renders identity, funding, and care team links", () => {
		render(
			<MantineProvider theme={ theme }>
				<ClientOverview
					client={ buildClient({
						person: {
							id: "person-1",
							name: "Maria Santos",
							first_name: "Maria",
							last_name: "Santos",
							contact: {
								id: "contact-1",
								addresses: [
									{
										id: "addr-1",
										address: "12 Oak St",
										city: "Walnut Creek",
										region: "CA",
										postal: "94597",
										country: "US",
										category_id: "cat-1",
										category: { id: "cat-1", name: "Home" } as Schema.Category,
										name: "Home",
									} as Schema.AddressesPersisted,
								],
								emails: [
									{
										id: "email-1",
										email: "maria@example.com",
										category_id: "cat-2",
										category: { id: "cat-2", name: "Personal" } as Schema.Category,
									} as Schema.EmailsPersisted,
								],
								phones: [
									{
										id: "phone-1",
										number: "9255550100",
										category: { id: "cat-3", name: "Home" } as Schema.Category,
									} as Schema.PhonesPersisted,
								],
								primary_address_id: "addr-1",
							},
						} as Schema.PeopleShow,
					}) }
				/>
			</MantineProvider>,
		)

		expect(screen.getByText("Maria")).toBeInTheDocument()
		expect(screen.getByText("40.00")).toBeInTheDocument()
		expect(screen.getByRole("link", { name: /12 Oak St/ })).toHaveAttribute(
			"href",
			expect.stringContaining("google.com/maps"),
		)
		expect(screen.getByRole("link", { name: "Lead Manager" })).toHaveAttribute("href", "/employees/lead-mgr")
		expect(screen.getByRole("link", { name: /Aide One/ })).toHaveAttribute("href", "/employees/aide-one")
		expect(screen.getByRole("link", { name: "Santos Home" })).toHaveAttribute("href", "/households/santos-home")
		expect(
			document.querySelector("a[href='/clients/maria-santos?tab=profile']"),
		).toBeNull()
	})

	it("hides edit actions until modify mode is enabled", () => {
		render(
			<MantineProvider theme={ theme }>
				<ModalsProvider>
					<ClientOverview
						client={ buildClient({
							links: [
								{
									id: "link-1",
									client_id: "client-1",
									title: "Care Portal",
									url: "https://example.com/care",
									created_at: new Date("2024-01-01"),
									updated_at: new Date("2024-01-01"),
								},
							],
						}) }
					/>
				</ModalsProvider>
			</MantineProvider>,
		)

		expect(screen.getByRole("link", { name: "Care Portal" })).toHaveAttribute(
			"href",
			"https://example.com/care",
		)
		expect(screen.queryByRole("button", { name: "views.clients.show.overview.edit_link" })).not.toBeInTheDocument()

		fireEvent.click(screen.getByRole("button", { name: "views.clients.show.overview.modify_links" }))
		expect(screen.getByRole("button", { name: "views.clients.show.overview.edit_link" })).toBeInTheDocument()
		expect(screen.getByRole("button", { name: "views.clients.show.overview.done_links" })).toBeInTheDocument()
	})

	it("hides household when the client has none", () => {
		render(
			<MantineProvider theme={ theme }>
				<ClientOverview
					client={ buildClient({
						household: null as unknown as Schema.HouseholdsPersisted,
					}) }
				/>
			</MantineProvider>,
		)

		expect(screen.queryByRole("link", { name: "Santos Home" })).not.toBeInTheDocument()
	})

	it("shows a last-day badge for pending-termination care team members", () => {
		render(
			<MantineProvider theme={ theme }>
				<ClientOverview
					client={ buildClient({
						current_attendants: [
							{
								id: "att-1",
								slug: "aide-one",
								name: "Aide One",
								status: "employed",
								inactive_at: new Date("2027-05-01T23:59:59Z"),
								person: { id: "p-att", name: "Aide One" },
							} as Schema.EmployeesPersisted,
						],
					}) }
				/>
			</MantineProvider>,
		)

		expect(screen.getByText(/Last day/)).toBeInTheDocument()
	})

	it("shows the primary phone under each natural support name", () => {
		render(
			<MantineProvider theme={ theme }>
				<ClientOverview
					client={ buildClient({
						support_contacts: [
							{
								id: "support-1",
								client_id: "client-1",
								name: "Rosa Santos",
								relationship: "family",
								is_emergency: false,
								priority: 1,
								person: {
									id: "p-support",
									agency_role: "support_contact",
									name: "Rosa Santos",
									slug: "rosa-santos",
									invitation_pending: false,
									login_enabled: false,
									contact: {
										id: "contact-support",
										contactable_id: "p-support",
										contactable_type: "Person",
										addresses: [],
										emails: [],
										phones: [buildPhone("phone-work", "9255550111"), buildPhone("phone-cell", "9255550122")],
										primary_phone_id: "phone-cell",
									},
								},
							},
						],
					}) }
				/>
			</MantineProvider>,
		)

		expect(document.querySelector("a[href='tel:+19255550122']")).toBeTruthy()
		expect(document.querySelector("a[href='tel:+19255550111']")).toBeNull()
	})

	it("shows the open shifts row when the viewer can see them", () => {
		render(
			<MantineProvider theme={ theme }>
				<ClientOverview
					client={ buildClient({ active_allergies_count: 0 }) }
					canViewOpenShifts
					openShiftsCount={ 7 }
				/>
			</MantineProvider>,
		)

		expect(document.querySelector("a[href='/clients/maria-santos/schedule']")).toBeTruthy()
		expect(screen.getByText("7")).toBeInTheDocument()
	})

	it("hides the open shifts row when the viewer cannot see open shifts", () => {
		render(
			<MantineProvider theme={ theme }>
				<ClientOverview
					client={ buildClient({ active_allergies_count: 0 }) }
					canViewOpenShifts={ false }
					openShiftsCount={ 7 }
				/>
			</MantineProvider>,
		)

		expect(document.querySelector("a[href='/clients/maria-santos/schedule']")).toBeNull()
	})
})
