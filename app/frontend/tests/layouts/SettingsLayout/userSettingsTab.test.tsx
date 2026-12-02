import { MantineProvider } from "@mantine/core"
import { cleanup, render, screen, within } from "@testing-library/react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { theme } from "@/lib/theme"

const mockPathname = vi.fn(() => "/settings/user/appearance")

vi.mock("@/lib/hooks", () => ({
	useLocation: () => ({
		pathname: mockPathname(),
		paths: ["settings", "user", "appearance"],
	}),
	useFeatures: () => ({
		enabled: () => false,
		features: { compliance_forms: false },
	}),
}))

vi.mock("@/layouts/AppLayout", () => ({
	AppLayout: ({ children }: { children: React.ReactNode }) => <div>{ children }</div>,
}))

function childRow() {
	const appearanceLink = screen.getByRole("link", { name: "Appearance" })
	const row = appearanceLink.closest(".childRow")
	expect(row).not.toBeNull()
	return row as HTMLElement
}

describe("SettingsLayout user settings tab", () => {
	beforeEach(() => {
		cleanup()
		mockPathname.mockReturnValue("/settings/user/appearance")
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

	it("marks User Settings active with Appearance and Security subnav", async () => {
		const { SettingsLayout } = await import("@/layouts/SettingsLayout")

		render(
			<MantineProvider theme={ theme } defaultColorScheme="light">
				<SettingsLayout>
					<div>content</div>
				</SettingsLayout>
			</MantineProvider>,
		)

		const userSettingsLink = screen.getByRole("link", { name: "User Settings" })
		expect(userSettingsLink).toHaveAttribute("href", "/settings/user/appearance")
		expect(userSettingsLink).toHaveAttribute("data-active", "true")
		expect(screen.getByRole("link", { name: "General" })).not.toHaveAttribute("data-active", "true")

		const subnav = within(childRow())
		expect(subnav.getByRole("link", { name: "Appearance" })).toHaveAttribute(
			"href",
			"/settings/user/appearance",
		)
		expect(subnav.getByRole("link", { name: "Security" })).toHaveAttribute(
			"href",
			"/settings/user/security",
		)
		expect(subnav.getByRole("link", { name: "Sessions" })).toHaveAttribute(
			"href",
			"/settings/user/sessions",
		)
	})

	it("marks Security active on the user security page", async () => {
		mockPathname.mockReturnValue("/settings/user/security")
		const { SettingsLayout } = await import("@/layouts/SettingsLayout")

		render(
			<MantineProvider theme={ theme } defaultColorScheme="light">
				<SettingsLayout>
					<div>content</div>
				</SettingsLayout>
			</MantineProvider>,
		)

		expect(screen.getByRole("link", { name: "User Settings" })).toHaveAttribute("data-active", "true")
		const subnav = within(childRow())
		expect(subnav.getByRole("link", { name: "Security" })).toHaveAttribute("data-active", "true")
		expect(subnav.getByRole("link", { name: "Appearance" })).not.toHaveAttribute("data-active", "true")
		expect(subnav.getByRole("link", { name: "Sessions" })).not.toHaveAttribute("data-active", "true")
	})

	it("marks Sessions active on the user sessions page", async () => {
		mockPathname.mockReturnValue("/settings/user/sessions")
		const { SettingsLayout } = await import("@/layouts/SettingsLayout")

		render(
			<MantineProvider theme={ theme } defaultColorScheme="light">
				<SettingsLayout>
					<div>content</div>
				</SettingsLayout>
			</MantineProvider>,
		)

		expect(screen.getByRole("link", { name: "User Settings" })).toHaveAttribute("data-active", "true")
		const subnav = within(childRow())
		expect(subnav.getByRole("link", { name: "Sessions" })).toHaveAttribute("data-active", "true")
		expect(subnav.getByRole("link", { name: "Security" })).not.toHaveAttribute("data-active", "true")
	})
})
