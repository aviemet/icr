import { MantineProvider } from "@mantine/core"
import { cleanup, render, screen } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { LogCurrentPanel } from "@/domains/OnCall/Log/LogCurrentPanel"
import { theme } from "@/lib/theme"

vi.mock("react-i18next", () => ({
	useTranslation: () => ({
		t: (key: string) => key,
	}),
	initReactI18next: { type: "3rdParty", init: () => {} },
}))

vi.mock("@inertiajs/react", () => ({
	Link: ({ children, href, ...props }: { children?: React.ReactNode, href: string }) => (
		<a href={ href } { ...props }>{ children }</a>
	),
}))

vi.mock("@/lib/hooks", () => ({
	usePermissions: () => ({ can: () => false }),
}))

const current: Schema.DashboardStatsOnCall = {
	label: "E-Pager",
	employee_name: "Alpha Holder",
	employee_slug: "alpha-holder",
	starts_at: "2026-12-07T08:00:00-08:00",
	ends_at: "2026-12-14T08:00:00-08:00",
	phone: "555-010-0199",
	overridden: false,
}

describe("LogCurrentPanel", () => {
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

	it("shows the current holder and links to the schedule", () => {
		render(
			<MantineProvider theme={ theme }>
				<LogCurrentPanel current={ current } label="E-Pager" />
			</MantineProvider>,
		)

		expect(screen.getByRole("link", { name: /Alpha Holder/i })).toHaveAttribute("href", "/employees/alpha-holder")
		expect(screen.getByRole("link", { name: /views.on_call.schedule.open/i })).toHaveAttribute("href", "/on_call/schedule")
	})
})
