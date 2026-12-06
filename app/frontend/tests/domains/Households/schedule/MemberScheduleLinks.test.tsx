import { MantineProvider } from "@mantine/core"
import { cleanup, render, screen } from "@testing-library/react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { MemberScheduleLinks } from "@/domains/Households/schedule/MemberScheduleLinks"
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

describe("MemberScheduleLinks", () => {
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

	it("links each current member to their client schedule", () => {
		render(
			<MantineProvider theme={ theme }>
				<MemberScheduleLinks
					memberships={ [
						{
							id: "m-1",
							household_id: "hh-1",
							client_id: "c-1",
							starts_at: new Date("2024-01-01"),
							created_at: new Date("2024-01-01"),
							updated_at: new Date("2024-01-01"),
							client: {
								id: "c-1",
								slug: "maria-santos",
								full_name: "Maria Santos",
								name: "Maria Santos",
								first_name: "Maria",
								last_name: "Santos",
								person_id: "p-1",
								person: { id: "p-1", name: "Maria Santos" } as Schema.PeoplePersisted,
								color_mappings: {},
								requires_24_hour_coverage: true,
								created_at: new Date("2024-01-01"),
								updated_at: new Date("2024-01-01"),
							},
						},
						{
							id: "m-2",
							household_id: "hh-1",
							client_id: "c-2",
							starts_at: new Date("2024-01-01"),
							created_at: new Date("2024-01-01"),
							updated_at: new Date("2024-01-01"),
							client: {
								id: "c-2",
								slug: "jose-santos",
								full_name: "Jose Santos",
								name: "Jose Santos",
								first_name: "Jose",
								last_name: "Santos",
								person_id: "p-2",
								person: { id: "p-2", name: "Jose Santos" } as Schema.PeoplePersisted,
								color_mappings: {},
								requires_24_hour_coverage: true,
								created_at: new Date("2024-01-01"),
								updated_at: new Date("2024-01-01"),
							},
						},
					] }
				/>
			</MantineProvider>,
		)

		expect(screen.getByRole("link", { name: "Maria Santos" })).toHaveAttribute(
			"href",
			"/clients/maria-santos/schedule",
		)
		expect(screen.getByRole("link", { name: "Jose Santos" })).toHaveAttribute(
			"href",
			"/clients/jose-santos/schedule",
		)
	})
})
