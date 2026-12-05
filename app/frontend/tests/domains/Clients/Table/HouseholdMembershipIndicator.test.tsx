import { MantineProvider } from "@mantine/core"
import { cleanup, render, screen } from "@testing-library/react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { HouseholdMembershipIndicator } from "@/domains/Clients/Table/HouseholdMembershipIndicator"
import { theme } from "@/lib/theme"

vi.mock("react-i18next", () => ({
	useTranslation: () => ({
		t: (key: string, options?: { name?: string }) => (
			options?.name ? `${key}:${options.name}` : key
		),
	}),
}))

vi.mock("@inertiajs/react", () => ({
	Link: ({ children, href, ...props }: { children?: React.ReactNode, href: string }) => (
		<a href={ href } { ...props }>{ children }</a>
	),
}))

describe("HouseholdMembershipIndicator", () => {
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

	it("links to the household show page when the client belongs to a household", () => {
		render(
			<MantineProvider theme={ theme }>
				<HouseholdMembershipIndicator
					household={ {
						id: "hh-1",
						slug: "santos-home",
						name: "Santos Home",
						clients: [],
						created_at: new Date("2024-01-01"),
						updated_at: new Date("2024-01-01"),
					} }
				/>
			</MantineProvider>,
		)

		expect(
			screen.getByRole("link", { name: "views.clients.table.household_membership:Santos Home" }),
		).toHaveAttribute("href", "/households/santos-home")
	})

	it("renders nothing when the client has no household", () => {
		const { container } = render(
			<MantineProvider theme={ theme }>
				<HouseholdMembershipIndicator household={ null } />
			</MantineProvider>,
		)

		expect(container.querySelector("a")).toBeNull()
	})
})
