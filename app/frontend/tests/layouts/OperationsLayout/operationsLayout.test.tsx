import { MantineProvider } from "@mantine/core"
import { cleanup, render, screen } from "@testing-library/react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { theme } from "@/lib/theme"

const mockCan = vi.fn((_resource: string, _action: string) => true)
const mockEnabled = vi.fn((_feature: string) => false)
const mockPathname = vi.fn(() => "/caseloads")

vi.mock("@/lib/hooks", () => ({
	useLocation: () => ({
		pathname: mockPathname(),
		paths: mockPathname().split("/").filter(Boolean),
	}),
	useFeatures: () => ({
		enabled: mockEnabled,
		features: { compliance_forms: false, vendors: mockEnabled("vendors") },
	}),
	usePermissions: () => ({ can: mockCan }),
}))

vi.mock("@/layouts/AppLayout", () => ({
	AppLayout: ({ children }: { children: React.ReactNode }) => <div>{ children }</div>,
}))

describe("OperationsLayout", () => {
	beforeEach(() => {
		cleanup()
		mockCan.mockReturnValue(true)
		mockEnabled.mockReturnValue(false)
		mockPathname.mockReturnValue("/caseloads")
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

	it("marks the matching operations tab active and hides vendors when the feature flag is off", async () => {
		mockPathname.mockReturnValue("/on_call")
		const { OperationsLayout } = await import("@/layouts/OperationsLayout")

		render(
			<MantineProvider theme={ theme } defaultColorScheme="light">
				<OperationsLayout>
					<div>content</div>
				</OperationsLayout>
			</MantineProvider>,
		)

		expect(screen.getByRole("link", { name: "E-Pager Log" })).toHaveAttribute("data-active", "true")
		expect(screen.getByRole("link", { name: "Overview" })).not.toHaveAttribute("data-active", "true")
		expect(screen.queryByRole("link", { name: "Vendors" })).toBeNull()
	})

	it("filters tabs by permission and shows vendors when enabled and permitted", async () => {
		mockEnabled.mockImplementation((feature: string) => feature === "vendors")
		mockCan.mockImplementation((resource: string, action: string) => (
			action === "index" && (resource === "doctors" || resource === "vendors")
		))
		mockPathname.mockReturnValue("/doctors")
		const { OperationsLayout } = await import("@/layouts/OperationsLayout")

		render(
			<MantineProvider theme={ theme } defaultColorScheme="light">
				<OperationsLayout>
					<div>content</div>
				</OperationsLayout>
			</MantineProvider>,
		)

		expect(screen.queryByRole("link", { name: "Incident Reports" })).toBeNull()
		expect(screen.getByRole("link", { name: "Doctors" })).toHaveAttribute("data-active", "true")
		expect(screen.getByRole("link", { name: "Vendors" })).toBeInTheDocument()
	})

	it("keeps the section tab active on a record sub-page", async () => {
		mockPathname.mockReturnValue("/incident_reports/abc/edit")
		const { OperationsLayout } = await import("@/layouts/OperationsLayout")

		render(
			<MantineProvider theme={ theme } defaultColorScheme="light">
				<OperationsLayout>
					<div>content</div>
				</OperationsLayout>
			</MantineProvider>,
		)

		expect(screen.getByRole("link", { name: "Incident Reports" })).toHaveAttribute("data-active", "true")
		expect(screen.getByRole("link", { name: "Overview" })).not.toHaveAttribute("data-active", "true")
	})

	it("omits the Overview tab when no operations tab is permitted", async () => {
		mockCan.mockReturnValue(false)
		mockPathname.mockReturnValue("/operations")
		const { OperationsLayout } = await import("@/layouts/OperationsLayout")

		render(
			<MantineProvider theme={ theme } defaultColorScheme="light">
				<OperationsLayout>
					<div>content</div>
				</OperationsLayout>
			</MantineProvider>,
		)

		expect(screen.queryByRole("link", { name: "Overview" })).toBeNull()
	})
})
