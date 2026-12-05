import { MantineProvider } from "@mantine/core"
import { cleanup, render, screen } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { SettingsLink } from "@/domains/OnCall/SettingsLink"
import { theme } from "@/lib/theme"

const mockCan = vi.fn()

vi.mock("react-i18next", () => ({
	useTranslation: () => ({
		t: (key: string) => key,
	}),
	initReactI18next: { type: "3rdParty", init: () => {} },
}))

vi.mock("@/lib/hooks", () => ({
	usePermissions: () => ({ can: mockCan }),
}))

vi.mock("@inertiajs/react", () => ({
	Link: ({ children, href, ...props }: { children?: React.ReactNode, href: string }) => (
		<a href={ href } { ...props }>{ children }</a>
	),
}))

describe("SettingsLink", () => {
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
		mockCan.mockReset()
	})

	it("links settings managers to on-call settings", () => {
		mockCan.mockImplementation((resource: string, action: string) => resource === "settings" && action === "index")

		render(
			<MantineProvider theme={ theme }>
				<SettingsLink />
			</MantineProvider>,
		)

		expect(screen.getByRole("link", { name: "views.on_call.schedule.manage_settings" }))
			.toHaveAttribute("href", "/settings/on_call")
	})

	it("hides the link when the viewer cannot manage settings", () => {
		mockCan.mockReturnValue(false)

		render(
			<MantineProvider theme={ theme }>
				<SettingsLink />
			</MantineProvider>,
		)

		expect(screen.queryByRole("link", { name: "views.on_call.schedule.manage_settings" })).not.toBeInTheDocument()
	})
})
