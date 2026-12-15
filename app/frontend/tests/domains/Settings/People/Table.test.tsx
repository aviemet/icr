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
		created_at: new Date(),
		updated_at: new Date(),
		user: {
			id: "user-1",
			created_at: new Date(),
			email: "ada@example.com",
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
