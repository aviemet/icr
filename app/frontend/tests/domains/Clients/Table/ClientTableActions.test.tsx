import { MantineProvider } from "@mantine/core"
import { cleanup, render, screen } from "@testing-library/react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { ClientTableActions } from "@/domains/Clients/Table/ClientTableActions"
import { theme } from "@/lib/theme"

vi.mock("react-i18next", () => ({
	useTranslation: () => ({
		t: (key: string) => key,
	}),
}))

vi.mock("@inertiajs/react", () => ({
	Link: ({ children, href, ...props }: { children?: React.ReactNode, href: string }) => (
		<a href={ href } { ...props }>{ children }</a>
	),
}))

function buildClient(overrides: Partial<Schema.ClientsIndex> = {}): Schema.ClientsIndex {
	return {
		id: "c-1",
		slug: "maria-santos",
		name: "Maria Santos",
		full_name: "Maria Santos",
		first_name: "Maria",
		last_name: "Santos",
		person_id: "p-1",
		person: { id: "p-1", name: "Maria Santos", first_name: "Maria", last_name: "Santos" } as Schema.PeoplePersisted,
		status: "active",
		color_mappings: {},
		requires_24_hour_coverage: true,
		household: {
			id: "hh-1",
			slug: "santos-home",
			name: "Santos Home",
			clients: [],
			created_at: new Date("2024-01-01"),
			updated_at: new Date("2024-01-01"),
		},
		created_at: new Date("2024-01-01"),
		updated_at: new Date("2024-01-01"),
		...overrides,
	}
}

describe("ClientTableActions", () => {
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

	it("includes the household schedule action when the client belongs to a household", () => {
		render(
			<MantineProvider theme={ theme }>
				<ClientTableActions client={ buildClient() } />
			</MantineProvider>,
		)

		expect(screen.getByLabelText("Schedule")).toHaveAttribute("href", "/clients/maria-santos/schedule")
		expect(screen.getByLabelText("views.clients.table.household_schedule")).toHaveAttribute(
			"href",
			"/households/santos-home/schedule",
		)
	})

	it("omits the household schedule action when the client has no household", () => {
		const client = buildClient()
		Reflect.deleteProperty(client, "household")

		render(
			<MantineProvider theme={ theme }>
				<ClientTableActions client={ client } />
			</MantineProvider>,
		)

		expect(screen.getByLabelText("Schedule")).toHaveAttribute("href", "/clients/maria-santos/schedule")
		expect(screen.queryByLabelText("views.clients.table.household_schedule")).toBeNull()
	})
})
