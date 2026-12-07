import { render, screen } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"

import { type TableColumn } from "@/components"
import { PersonTable } from "@/domains/Settings/People/Table"

vi.mock("@/lib/hooks", async importOriginal => ({
	...(await importOriginal<typeof import("@/lib/hooks")>()),
	usePageProps: () => ({
		auth: { user: { id: "admin-user-id" } },
	}),
}))

vi.mock("@/components", () => ({
	Button: ({ children, onClick }: { children: React.ReactNode, onClick?: () => void }) => (
		<button type="button" onClick={ onClick }>{ children }</button>
	),
	Group: ({ children }: { children: React.ReactNode }) => <div>{ children }</div>,
	Link: ({ href, children }: { href: string, children: React.ReactNode }) => <a href={ href }>{ children }</a>,
	Paper: ({ children }: { children: React.ReactNode }) => <div>{ children }</div>,
	Table: {
		Provider: ({ children }: { children: React.ReactNode }) => <div>{ children }</div>,
		Pagination: () => null,
	},
	DataTable: ({
		columns,
		records,
	}: {
		columns: Array<TableColumn<Schema.PeopleIndex>>
		records: Schema.PeopleIndex[]
	}) => (
		<div>
			{ records.map((record) => (
				<div key={ record.id }>
					{ columns.map((column, index) => (
						<div key={ String(column.accessor) }>
							{ column.render ? column.render(record, index) : null }
						</div>
					)) }
				</div>
			)) }
		</div>
	),
	Text: ({ children }: { children: React.ReactNode }) => <span>{ children }</span>,
}))

vi.mock("@/components/Button", () => ({
	EditButton: ({ href }: { href: string }) => <a href={ href }>Edit</a>,
}))

const records: Schema.PeopleIndex[] = [
	{
		id: "person-1",
		slug: "ada-lovelace",
		name: "Ada Lovelace",
		first_name: "Ada",
		last_name: "Lovelace",
		agency_role: "Employee",
		login_enabled: true,
		invitation_pending: false,
		administrator: false,
		client: {
			id: "client-1",
			active_at: new Date(),
			color_mappings: {},
			custom_attendant_colors: false,
			requires_24_hour_coverage: true,
			created_at: new Date(),
			first_name: "Ada",
			full_name: "Ada Lovelace",
			last_name: "Lovelace",
			name: "Ada Lovelace",
			person: {
				id: "person-1",
				agency_role: "Employee",
				created_at: new Date(),
				invitation_pending: false,
				login_enabled: true,
				updated_at: new Date(),
				name: "Ada Lovelace",
				slug: "ada-lovelace",
			},
			person_id: "person-1",
			slug: "client-1",
			updated_at: new Date(),
		},
		employee: {
			id: "employee-1",
			color_mappings: {},
			created_at: new Date(),
			desired_compensation_currency: "USD",
			desired_compensation_period: "hourly",
			eligible_for_hire: true,
			first_name: "Ada",
			full_name: "Ada Lovelace",
			job_title: {
				id: "job-title-1",
				department: {
					id: "department-1",
					name: "Care",
					slug: "care",
				},
				department_id: "department-1",
				description: "Facilitator work",
				name: "Facilitator",
				slug: "facilitator",
			},
			last_name: "Lovelace",
			name: "Ada Lovelace",
			overtime_policy: "standard",
			person: {
				id: "person-1",
				agency_role: "Employee",
				created_at: new Date(),
				invitation_pending: false,
				login_enabled: true,
				updated_at: new Date(),
				name: "Ada Lovelace",
				slug: "ada-lovelace",
			},
			person_id: "person-1",
			slug: "employee-1",
			status: "employed",
			updated_at: new Date(),
		},
		created_at: new Date(),
		updated_at: new Date(),
		user: {
			id: "user-1",
			active: true,
			created_at: new Date(),
			email: "ada@example.com",
			person: {
				id: "person-1",
				agency_role: "Employee",
				created_at: new Date(),
				invitation_pending: false,
				login_enabled: true,
				updated_at: new Date(),
				name: "Ada Lovelace",
				slug: "ada-lovelace",
			},
			slug: "user-1",
			updated_at: new Date(),
		},
	},
]

describe("PersonTable navigation", () => {
	it("routes name, email, and edit actions through settings people routes", () => {
		render(<PersonTable records={ records } />)

		expect(screen.getByRole("link", { name: "Ada" })).toHaveAttribute("href", "/settings/people/ada-lovelace")
		expect(screen.getByRole("link", { name: "Lovelace" })).toHaveAttribute("href", "/settings/people/ada-lovelace")
		expect(screen.getByRole("link", { name: "ada@example.com" })).toHaveAttribute("href", "/settings/people/ada-lovelace")
		expect(screen.getByRole("link", { name: "Edit" })).toHaveAttribute("href", "/settings/people/ada-lovelace/edit")
	})
})
