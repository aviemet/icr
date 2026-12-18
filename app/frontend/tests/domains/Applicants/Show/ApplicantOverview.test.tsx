import { MantineProvider } from "@mantine/core"
import { cleanup, render, screen } from "@testing-library/react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { ApplicantOverview } from "@/domains/Applicants/Show/ApplicantOverview"
import { theme } from "@/lib/theme"

vi.mock("react-i18next", () => ({
	useTranslation: () => ({
		t: (key: string, options?: { defaultValue?: string }) => options?.defaultValue ?? key,
	}),
	initReactI18next: { type: "3rdParty", init: () => {} },
}))

vi.mock("@inertiajs/react", () => ({
	Link: ({ children, href, ...props }: { children?: React.ReactNode, href: string }) => (
		<a href={ href } { ...props }>{ children }</a>
	),
}))

vi.mock("@/lib/hooks", async (importOriginal) => ({
	...await importOriginal<typeof import("@/lib/hooks")>(),
	useRecordCanUpdate: () => true,
}))

function buildApplicant(overrides: Partial<Schema.EmployeesApplicantShow> = {}): Schema.EmployeesApplicantShow {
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
			name: "Ada Lovelace",
			contact: {
				id: "contact-1",
				phones: [
					{ id: "phone-1", number: "5551234567", category: { id: "cat-phone", name: "Mobile" } },
				],
				emails: [
					{ id: "email-1", email: "ada@example.test", category: { id: "cat-email", name: "Personal" } },
				],
				addresses: [
					{
						id: "address-1",
						name: "Home",
						address: "123 Main St",
						city: "Springfield",
						region: "IL",
						postal: "62701",
						country: "US",
						category: { id: "cat-address", name: "Home" },
						category_id: "cat-address",
					},
				],
				primary_phone_id: "phone-1",
				primary_email_id: "email-1",
				primary_address_id: "address-1",
			},
		} as Schema.PeopleShow,
		status: "applicant",
		hiring_state: "open",
		expiring_credentials_count: 0,
		expiring_clearances_count: 0,
		clearances: [],
		color_mappings: {},
		created_at: new Date("2024-01-01"),
		credentials: [],
		desired_compensation_currency: "USD",
		desired_compensation_period: "hourly",
		documents: [
			{
				id: "doc-1",
				title: "Background Check",
				download_url: "/documents/doc-1",
				category: { id: "cat-1", name: "Screening" },
			} as Schema.Document,
		],
		eligible_for_hire: true,
		identifications: [],
		images: [],
		interviews: [
			{
				id: "int-1",
				scheduled_at: new Date("2099-06-01T15:00:00Z"),
				interview_type: "Phone",
				location: "Zoom",
			} as Schema.EmployeeInterviewsPersisted,
		],
		job_title: { id: "jt-1", name: "Caregiver" } as Schema.EmployeeJobTitle,
		offers: [],
		references: [],
		resume: {
			id: "resume-1",
			filename: "ada-resume.pdf",
			url: "/files/ada-resume.pdf",
		} as Schema.AttachmentsFile,
		updated_at: new Date("2024-01-01"),
		overtime_policy: "standard",
		...overrides,
	}
}

describe("ApplicantOverview", () => {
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

	it("surfaces interviews, documents, and unmet requirements", () => {
		render(
			<MantineProvider theme={ theme } defaultColorScheme="light">
				<ApplicantOverview
					employee={ buildApplicant() }
					requirementFulfillments={ {
						requirements: [
							{
								requirement_id: "req-1",
								name: "CPR Certification",
								scope_label: "Company",
								status: "unmet",
								items: [],
							},
						],
						met_count: 0,
						unmet_count: 1,
						total_count: 1,
					} }
				/>
			</MantineProvider>,
		)

		expect(screen.getByText("Phone - Zoom")).toBeInTheDocument()
		expect(screen.getByRole("link", { name: /123-4567/ })).toBeInTheDocument()
		expect(screen.getByRole("link", { name: "ada@example.test" })).toBeInTheDocument()
		expect(screen.getByText("123 Main St")).toBeInTheDocument()
		expect(screen.getByRole("link", { name: "ada-resume.pdf" })).toHaveAttribute("href", "/files/ada-resume.pdf")
		expect(screen.getByRole("link", { name: "Background Check" })).toHaveAttribute("href", "/documents/doc-1")
		expect(screen.getByText("CPR Certification")).toBeInTheDocument()
		expect(screen.queryByText(/pipeline/i)).not.toBeInTheDocument()
		expect(screen.queryByText(/quick_links/i)).not.toBeInTheDocument()
	})
})
