import { MantineProvider } from "@mantine/core"
import { ModalsProvider } from "@mantine/modals"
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
			if(key === "views.pay_periods.clients.pending_shifts") {
				return `${options?.count} shifts awaiting facilitator review`
			}
			if(key === "views.pay_periods.clients.clients_needing_review") {
				return `${options?.count} clients still need review`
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
		post: vi.fn(),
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

	it("shows the pending review signal and employees tab for directors", () => {
		const periodClients = [
			client({ id: "1", name: "Roscoe Morgan", ihss_authorized_hours: "80.0" }),
			client({ id: "2", name: "Mozell Nader", ihss_authorized_hours: "40.0" }),
		]

		render(
			<MantineProvider theme={ theme }>
				<ModalsProvider>
					<ClientsBoard
						payPeriodSlug="2024-03-16"
						periodDates={ ["2024-03-16T00:00:00-07:00", "2024-03-31T23:59:59-07:00"] }
						runStatus="open"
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
				</ModalsProvider>
			</MantineProvider>,
		)

		expect(screen.getByText("5 shifts awaiting facilitator review")).toBeInTheDocument()
		expect(screen.getByText("1 clients still need review")).toBeInTheDocument()
		expect(screen.getByRole("tab", { name: "views.pay_periods.show.employees_tab" })).toBeInTheDocument()
		expect(screen.getByRole("tab", { name: "views.pay_periods.show.clients_tab" })).toBeInTheDocument()
		expect(screen.queryByText("views.pay_periods.index.workflow.pending")).not.toBeInTheDocument()
	})

	it("hides the employees tab for facilitators", () => {
		render(
			<MantineProvider theme={ theme }>
				<ModalsProvider>
					<ClientsBoard
						payPeriodSlug="2024-03-16"
						periodDates={ ["2024-03-16T00:00:00-07:00", "2024-03-31T23:59:59-07:00"] }
						runStatus="open"
						finalized={ false }
						canViewEmployees={ false }
						facilitatorPendingShiftCount={ 0 }
						periodClients={ [client({ id: "1", name: "Roscoe Morgan" })] }
						pendingShiftCountByClient={ { "1": 0 } }
						reviewedShiftCountByClient={ { "1": 2 } }
						totalShiftCountByClient={ { "1": 2 } }
					/>
				</ModalsProvider>
			</MantineProvider>,
		)

		expect(screen.queryByRole("tab", { name: "views.pay_periods.show.employees_tab" })).not.toBeInTheDocument()
		expect(screen.getByRole("tab", { name: "views.pay_periods.show.clients_tab" })).toBeInTheDocument()
	})
})
