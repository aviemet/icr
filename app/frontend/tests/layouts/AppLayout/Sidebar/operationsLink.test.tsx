import { AppShell, MantineProvider } from "@mantine/core"
import { cleanup, render, screen } from "@testing-library/react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { theme } from "@/lib/theme"

const mockCan = vi.fn((_resource: string, _action: string) => true)
const mockEnabled = vi.fn((_feature: string) => false)
const mockPaths = vi.fn(() => ["doctors"])

vi.mock("@/lib/hooks", () => ({
	useLocation: () => ({
		pathname: `/${mockPaths().join("/")}`,
		paths: mockPaths(),
	}),
	useFeatures: () => ({
		enabled: mockEnabled,
		features: { compliance_forms: false, vendors: mockEnabled("vendors") },
	}),
	usePermissions: () => ({ can: mockCan }),
	usePageProps: () => ({
		auth: {
			user: { person: { name: "Alex Rivera" } },
			own_employee_slug: null,
		},
	}),
}))

vi.mock("@/lib/store", () => ({
	useStore: () => ({
		sidebarOpen: true,
		siteTitle: "ICR",
		collapsedMenus: {},
		toggleMenuCollapsed: vi.fn(),
		toggleSidebarOpen: vi.fn(),
	}),
}))

vi.mock("@/features/Alerts", () => ({
	AlertsBell: () => <div />,
}))

vi.mock("@/layouts/AppLayout/Sidebar/UserMenu", () => ({
	UserMenu: () => <div />,
}))

describe("Sidebar Operations link", () => {
	beforeEach(() => {
		cleanup()
		mockCan.mockReturnValue(true)
		mockEnabled.mockReturnValue(false)
		mockPaths.mockReturnValue(["doctors"])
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

	it("links to the first permitted operations tab and marks active on operations routes", async () => {
		mockCan.mockImplementation((resource: string, action: string) => (
			action === "index" && (resource === "on_call/log_entries" || resource === "doctors")
		))
		const { Sidebar } = await import("@/layouts/AppLayout/Sidebar")

		render(
			<MantineProvider theme={ theme } defaultColorScheme="light">
				<AppShell>
					<Sidebar />
				</AppShell>
			</MantineProvider>,
		)

		const operationsLink = screen.getByRole("link", { name: "Operations" })
		expect(operationsLink).toHaveAttribute("href", "/on_call/log")
		expect(operationsLink.closest(".nav-link")).toHaveClass("active")
		expect(screen.getByRole("link", { name: "Doctors" }).closest(".nav-link")).toHaveClass("active")
		expect(screen.getByRole("link", { name: "E-Pager Log" }).closest(".nav-link")).not.toHaveClass("active")
	})

	it("marks Operations and Applicants active on /employees/applicants", async () => {
		mockPaths.mockReturnValue(["employees", "applicants"])
		const { Sidebar } = await import("@/layouts/AppLayout/Sidebar")

		render(
			<MantineProvider theme={ theme } defaultColorScheme="light">
				<AppShell>
					<Sidebar />
				</AppShell>
			</MantineProvider>,
		)

		expect(screen.getByRole("link", { name: "Operations" }).closest(".nav-link")).toHaveClass("active")
		expect(screen.getByRole("link", { name: "Applicants" }).closest(".nav-link")).toHaveClass("active")
		expect(screen.getByRole("link", { name: "Employees" }).closest(".nav-link")).not.toHaveClass("active")
	})

	it("omits Operations when no operations tabs are permitted", async () => {
		mockCan.mockReturnValue(false)
		mockPaths.mockReturnValue([""])
		const { Sidebar } = await import("@/layouts/AppLayout/Sidebar")

		render(
			<MantineProvider theme={ theme } defaultColorScheme="light">
				<AppShell>
					<Sidebar />
				</AppShell>
			</MantineProvider>,
		)

		expect(screen.queryByRole("link", { name: "Operations" })).toBeNull()
	})
})
