import { MantineProvider } from "@mantine/core"
import { cleanup, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { ReportCatalog } from "@/domains/Reports"
import { Routes } from "@/lib"
import { theme } from "@/lib/theme"
import { type ReportCategory } from "@/types/ReportCategory"

vi.mock("@inertiajs/react", async importOriginal => ({
	...await importOriginal<typeof import("@inertiajs/react")>(),
	Link: ({ children, href, className }: { children?: React.ReactNode, href: string, className?: string }) => (
		<a href={ href } className={ className }>{ children }</a>
	),
}))

function buildReport(slug: string, name: string, description: string, category: ReportCategory): Schema.ReportDefinitionsIndex {
	return {
		id: slug,
		aggregator_keys: {},
		category,
		columns: {},
		created_at: new Date("2026-01-01"),
		default_filters: {},
		description,
		format: "xlsx",
		grouper_keys: {},
		mode: "list",
		name,
		phi: false,
		resource_key: slug,
		slug,
		system: true,
		updated_at: new Date("2026-01-01"),
	}
}

const reports = [
	buildReport("overtime-detail", "Overtime Detail", "Shifts that earned overtime", "payroll"),
	buildReport("mileage-log", "Mileage Log", "Reimbursable miles", "payroll"),
	buildReport("client-roster", "Client Roster", "Active clients with overtime notes", "clients"),
	buildReport("employee-roster", "Employee Roster", "Employees and managers", "people"),
]

describe("ReportCatalog", () => {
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

	it("narrows the visible reports to those matching the search by name or description", async () => {
		const user = userEvent.setup()
		render(
			<MantineProvider theme={ theme } defaultColorScheme="light">
				<ReportCatalog reports={ reports } />
			</MantineProvider>,
		)

		expect(screen.getAllByRole("link")).toHaveLength(4)

		await user.type(screen.getByRole("textbox", { name: "Search reports" }), "overtime")

		const hrefs = screen.getAllByRole("link").map(link => link.getAttribute("href"))
		expect(hrefs).toEqual([
			Routes.reportDefinition("overtime-detail"),
			Routes.reportDefinition("client-roster"),
		])
	})
})
