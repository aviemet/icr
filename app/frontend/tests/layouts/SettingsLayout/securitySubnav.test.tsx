import { MantineProvider } from "@mantine/core"
import { cleanup, render, screen } from "@testing-library/react"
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

	it("marks Security active on the authentication page", async () => {
		const { SettingsLayout } = await import("@/layouts/SettingsLayout")

		render(
			<MantineProvider theme={ theme } defaultColorScheme="light">
				<SettingsLayout>
					<div>content</div>
				</SettingsLayout>
			</MantineProvider>,
		)

		expect(screen.getByRole("link", { name: "Security" })).toHaveAttribute("data-active", "true")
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
