import { MantineProvider } from "@mantine/core"
import { cleanup, render, screen } from "@testing-library/react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { Table } from "@/components"
import { ClientsTable } from "@/domains/PayPeriods/ClientsTable"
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
		reload: vi.fn(),
	},
}))

vi.mock("@/lib/hooks/useLocation", () => ({
	useLocation: () => ({
		pathname: "/payroll/periods/2024-03-16/clients",
		path: "/payroll/periods/2024-03-16/clients",
		params: new URLSearchParams(),
		paramsAsJson: {},
		search: "",
	}),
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
		...overrides,
	}
}

describe("ClientsTable", () => {
	beforeEach(() => {
		cleanup()
		Object.defineProperty(window, "matchMedia", {
			writable: true,
			value: (query: string) => ({
				matches: true,
				media: query,
				onchange: null,
				addListener: () => {},
				removeListener: () => {},
				addEventListener: () => {},
				removeEventListener: () => {},
				dispatchEvent: () => false,
			}),
		})
	})

	it("formats serializer authorized-hour strings in the month used column", () => {
		render(
			<MantineProvider theme={ theme }>
				<Table.Provider model="clients">
					<ClientsTable
						payPeriodSlug="2024-03-16"
						clients={ [
							client({ id: "1", name: "Roscoe Morgan", ihss_authorized_hours: "80.0" }),
							client({ id: "2", name: "Mozell Nader", ihss_authorized_hours: "40.0" }),
						] }
						pendingShiftCountByClient={ { "1": 5, "2": 0 } }
						reviewedShiftCountByClient={ { "1": 0, "2": 4 } }
						totalShiftCountByClient={ { "1": 5, "2": 4 } }
						ihssHoursByClient={ { "1": 6, "2": 0 } }
						ihssMonthUsage={ {
							"1": { "2024-03": { authorized: 80, used: 6, remaining: 74 } },
							"2": { "2024-03": { authorized: 40, used: 0, remaining: 40 } },
						} }
					/>
				</Table.Provider>
			</MantineProvider>,
		)

		expect(screen.getAllByText((_, element) => element?.tagName === "P" && element.textContent === "6.00 / 80.00").length).toBeGreaterThan(0)
		expect(screen.getAllByText((_, element) => element?.tagName === "P" && element.textContent === "0.00 / 40.00").length).toBeGreaterThan(0)
	})
})
