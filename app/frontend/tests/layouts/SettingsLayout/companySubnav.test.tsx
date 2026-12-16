import { MantineProvider } from "@mantine/core"
import { cleanup, render, screen, within } from "@testing-library/react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { theme } from "@/lib/theme"

const mockCan = vi.fn((_resource: string, _action: string) => true)
const mockPathname = vi.fn(() => "/settings/company")

vi.mock("@/lib/hooks", () => ({
	useLocation: () => ({
		pathname: mockPathname(),
		paths: ["settings", "company"],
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

describe("SettingsLayout company subnav", () => {
	beforeEach(() => {
		cleanup()
		mockCan.mockReturnValue(true)
		mockPathname.mockReturnValue("/settings/company")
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

	it("nests Incident Reports under Company after Details", async () => {
		const { SettingsLayout } = await import("@/layouts/SettingsLayout")

		render(
			<MantineProvider theme={ theme } defaultColorScheme="light">
				<SettingsLayout>
					<div>content</div>
				</SettingsLayout>
			</MantineProvider>,
		)

		const companyLink = screen.getByRole("link", { name: "Company" })
		expect(companyLink).toHaveAttribute("href", "/settings/company")
		expect(companyLink).toHaveAttribute("data-active", "true")

		const childRow = screen.getByRole("link", { name: "Details" }).closest(".childRow")
		expect(childRow).not.toBeNull()
		const childLinks = within(childRow as HTMLElement).getAllByRole("link")
		expect(childLinks.map(link => link.textContent)).toEqual([
			"Details",
			"Incident Reports",
			"Job Titles",
			"Departments",
			"Requirements",
			"Hiring Pipeline",
			"On-Call",
		])

		expect(screen.getByRole("link", { name: "Details" })).toHaveAttribute("href", "/settings/company")
		expect(screen.getByRole("link", { name: "Incident Reports" })).toHaveAttribute(
			"href",
			"/settings/company/incident_reports",
		)
		expect(screen.getByRole("link", { name: "Details" })).toHaveAttribute("data-active", "true")
	})

	it("keeps Incident Reports active on the incident report settings page", async () => {
		mockPathname.mockReturnValue("/settings/company/incident_reports")
		const { SettingsLayout } = await import("@/layouts/SettingsLayout")

		render(
			<MantineProvider theme={ theme } defaultColorScheme="light">
				<SettingsLayout>
					<div>content</div>
				</SettingsLayout>
			</MantineProvider>,
		)

		expect(screen.getByRole("link", { name: "Company" })).toHaveAttribute("data-active", "true")
		expect(screen.getByRole("link", { name: "Incident Reports" })).toHaveAttribute("data-active", "true")
		expect(screen.getByRole("link", { name: "Details" })).not.toHaveAttribute("data-active", "true")
	})
})
