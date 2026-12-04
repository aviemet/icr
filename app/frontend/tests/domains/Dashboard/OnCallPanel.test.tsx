import { MantineProvider } from "@mantine/core"
import { cleanup, render, screen } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { OnCallPanel } from "@/domains/Dashboard/OnCallPanel"
import { theme } from "@/lib/theme"

vi.mock("react-i18next", () => ({
	useTranslation: () => ({
		t: (key: string) => {
			if(key === "views.on_call.dashboard.no_phone") return "No phone on file"
			if(key === "views.on_call.dashboard.override_badge") return "Override"
			return key
		},
	}),
	initReactI18next: { type: "3rdParty", init: () => {} },
}))

vi.mock("@inertiajs/react", () => ({
	Link: ({ children, href, ...props }: { children?: React.ReactNode, href: string }) => (
		<a href={ href } { ...props }>{ children }</a>
	),
}))

const baseOnCall: Schema.DashboardStatsOnCall = {
	label: "E-Pager",
	employee_name: "Alpha Holder",
	employee_slug: "alpha-holder",
	starts_at: "2026-12-07T00:00:00-08:00",
	ends_at: "2026-12-14T00:00:00-08:00",
	phone: "555-010-0199 x14",
	overridden: false,
}

function renderPanel(onCall: Schema.DashboardStatsOnCall) {
	render(
		<MantineProvider theme={ theme }>
			<OnCallPanel onCall={ onCall } />
		</MantineProvider>,
	)
}

describe("OnCallPanel", () => {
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

	it("dials the holder's phone without the extension", () => {
		renderPanel(baseOnCall)

		expect(screen.getByRole("link", { name: "555-010-0199 x14" })).toHaveAttribute("href", "tel:555-010-0199")
	})

	it("shows the override and the rotation holder it replaces while an override is active", () => {
		renderPanel({ ...baseOnCall, overridden: true, rotation_employee_name: "Bravo Rotation" })

		expect(screen.getByText("Override")).toBeInTheDocument()
		expect(screen.getByText("Bravo Rotation")).toBeInTheDocument()
	})

	it("omits the dial link and flags the missing phone when none is on file", () => {
		renderPanel({ ...baseOnCall, phone: undefined })

		expect(screen.getByText("No phone on file")).toBeInTheDocument()
		expect(screen.queryByRole("link", { name: /555/ })).not.toBeInTheDocument()
	})
})
