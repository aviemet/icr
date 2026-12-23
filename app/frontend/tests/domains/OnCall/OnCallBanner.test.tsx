import { MantineProvider } from "@mantine/core"
import { cleanup, render, screen } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { OnCallBanner } from "@/domains/OnCall/OnCallBanner"
import { theme } from "@/lib/theme"

vi.mock("react-i18next", () => ({
	useTranslation: () => ({
		t: (key: string) => {
			if(key === "views.on_call.settings.current.no_phone") return "No phone on file"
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

const mockPathname = vi.fn(() => "/")

vi.mock("@/lib/hooks", () => ({
	usePermissions: () => ({ can: () => false }),
	useLocation: () => ({ pathname: mockPathname() }),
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

function renderBanner(current: Schema.DashboardStatsOnCall) {
	render(
		<MantineProvider theme={ theme }>
			<OnCallBanner current={ current } label={ current.label } />
		</MantineProvider>,
	)
}

describe("OnCallBanner", () => {
	beforeEach(() => {
		mockPathname.mockReturnValue("/")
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
		renderBanner(baseOnCall)

		expect(screen.getByRole("link", { name: /555/ })).toHaveAttribute("href", "tel:+15550100199")
	})

	it("omits the dial link and flags the missing phone when none is on file", () => {
		renderBanner({ ...baseOnCall, phone: undefined })

		expect(screen.getByText("No phone on file")).toBeInTheDocument()
		expect(screen.queryByRole("link", { name: /555/ })).not.toBeInTheDocument()
	})

	it("links the current holder to their employee record", () => {
		renderBanner(baseOnCall)

		expect(screen.getByRole("link", { name: /Alpha Holder/i })).toHaveAttribute("href", "/employees/alpha-holder")
	})

	it("hides the Open Log link when already on the log page", () => {
		mockPathname.mockReturnValue("/on_call/log")
		renderBanner(baseOnCall)

		expect(screen.queryByRole("link", { name: /open_log/i })).not.toBeInTheDocument()
	})
})
