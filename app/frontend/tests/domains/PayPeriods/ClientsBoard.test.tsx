import { MantineProvider } from "@mantine/core"
import { cleanup, render, screen } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { ClientsBoard } from "@/domains/PayPeriods/ClientsBoard"
import { theme } from "@/lib/theme"

vi.mock("react-i18next", () => ({
	useTranslation: () => ({
		t: (key: string, options?: Record<string, string | number>) => {
			if(key === "views.pay_periods.clients.reviewed_of_total") {
				return `${options?.reviewed} / ${options?.total}`
			}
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
		get: vi.fn(),
		visit: vi.fn(),
	},
}))

function client(
	overrides: Partial<Schema.ClientsPersisted> & Pick<Schema.ClientsPersisted, "id" | "name">,
): Schema.ClientsPersisted {
	const name = overrides.name
	return {
		slug: name.toLowerCase().replace(/\s+/g, "-"),
		first_name: name.split(" ")[0] ?? name,
		last_name: name.split(" ").slice(1).join(" ") || name,
		full_name: name,
		person_id: `${overrides.id}-person`,
		person: { id: `${overrides.id}-person`, name } as Schema.PeoplePersisted,
		color_mappings: {},
		custom_attendant_colors: false,
		requires_24_hour_coverage: true,
		created_at: new Date("2024-03-01"),
		updated_at: new Date("2024-03-01"),
		ihss_authorized_hours: 40,
		...overrides,
	}
}

describe("ClientsBoard", () => {
	beforeEach(() => {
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
		cleanup()
	})

	it("renders totals and employee payroll link", () => {
		const periodClients = [
			client({ id: "1", name: "Roscoe Morgan", ihss_authorized_hours: 80 }),
			client({ id: "2", name: "Mozell Nader", ihss_authorized_hours: 40 }),
		]

		render(
			<MantineProvider theme={ theme }>
				<ClientsBoard
					payPeriodSlug="2024-03-16"
					periodDates={ ["2024-03-16T00:00:00-07:00", "2024-03-31T23:59:59-07:00"] }
					finalized={ false }
					canViewEmployees
					facilitatorPendingShiftCount={ 5 }
					periodClients={ periodClients }
					pendingShiftCountByClient={ { "1": 5, "2": 0 } }
					reviewedShiftCountByClient={ { "1": 0, "2": 4 } }
					totalShiftCountByClient={ { "1": 5, "2": 4 } }
					ihssHoursByClient={ { "1": 6, "2": 0 } }
					ihssMonthUsage={ {
						"1": { "2024-03": { authorized: 80, used: 6, remaining: 74 } },
						"2": { "2024-03": { authorized: 40, used: 0, remaining: 40 } },
					} }
				/>
			</MantineProvider>,
		)

		expect(screen.getByRole("link", { name: "views.pay_periods.clients.view_employees" })).toHaveAttribute(
			"href",
			"/payroll/periods/2024-03-16",
		)
		expect(screen.getByText("6.00")).toBeInTheDocument()
		expect(screen.getByText("120.00")).toBeInTheDocument()
		expect(screen.getByText("114.00")).toBeInTheDocument()
	})
})
