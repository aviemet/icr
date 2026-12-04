import { MantineProvider } from "@mantine/core"
import { cleanup, render, screen, within } from "@testing-library/react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { theme } from "@/lib/theme"

const mockCan = vi.fn((_resource: string, _action: string) => true)
const mockPathname = vi.fn(() => "/settings/security/authentication")

vi.mock("@/lib/hooks", () => ({
	useLocation: () => ({
		pathname: mockPathname(),
		paths: ["settings", "security", "authentication"],
	}),
	useFeatures: () => ({
		enabled: () => false,
		features: { compliance_forms: false },
	}),
	usePermissions: () => ({ can: mockCan }),
}))

vi.mock("@/layouts/AppLayout", () => ({
	AppLayout: ({ children }: { children: React.ReactNode }) => <div>{ children }</div>,
}))

describe("SettingsLayout security subnav", () => {
	beforeEach(() => {
		cleanup()
		mockCan.mockReturnValue(true)
		mockPathname.mockReturnValue("/settings/security/authentication")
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

	it("nests People under Security with Authentication and Audit siblings", async () => {
		const { SettingsLayout } = await import("@/layouts/SettingsLayout")

		render(
			<MantineProvider theme={ theme } defaultColorScheme="light">
				<SettingsLayout>
					<div>content</div>
				</SettingsLayout>
			</MantineProvider>,
		)

		const securityLink = screen.getByRole("link", { name: "Security" })
		expect(securityLink).toHaveAttribute("href", "/settings/security/authentication")
		expect(securityLink).toHaveAttribute("data-active", "true")

		const parentRow = securityLink.closest(".parentRow")
		expect(parentRow).not.toBeNull()
		expect(within(parentRow as HTMLElement).queryByRole("link", { name: "People" })).toBeNull()

		expect(screen.getByRole("link", { name: "Authentication" })).toHaveAttribute(
			"href",
			"/settings/security/authentication",
		)
		expect(screen.getByRole("link", { name: "People" })).toHaveAttribute("href", "/settings/people")
		expect(screen.getByRole("link", { name: "Audit" })).toHaveAttribute(
			"href",
			"/settings/security/audit",
		)
	})

	it("keeps Security active on People pages", async () => {
		mockPathname.mockReturnValue("/settings/people")
		const { SettingsLayout } = await import("@/layouts/SettingsLayout")

		render(
			<MantineProvider theme={ theme } defaultColorScheme="light">
				<SettingsLayout>
					<div>content</div>
				</SettingsLayout>
			</MantineProvider>,
		)

		expect(screen.getByRole("link", { name: "Security" })).toHaveAttribute("data-active", "true")
		expect(screen.getByRole("link", { name: "People" })).toHaveAttribute("data-active", "true")
	})
})
