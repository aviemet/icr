import { MantineProvider } from "@mantine/core"
import { cleanup, render, screen } from "@testing-library/react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { HouseholdScheduleLink } from "@/domains/Clients/schedule/HouseholdScheduleLink"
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

describe("HouseholdScheduleLink", () => {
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

	it("links to the household schedule", () => {
		render(
			<MantineProvider theme={ theme }>
				<HouseholdScheduleLink household={ { name: "Santos Home", slug: "santos-home" } } />
			</MantineProvider>,
		)

		expect(
			screen.getByRole("link", { name: "views.clients.schedule.household_schedule:Santos Home" }),
		).toHaveAttribute("href", "/households/santos-home/schedule")
	})
})
