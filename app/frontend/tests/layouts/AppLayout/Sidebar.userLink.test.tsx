import { AppShell, MantineProvider } from "@mantine/core"
import { cleanup, render, screen } from "@testing-library/react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { Sidebar } from "@/layouts/AppLayout/Sidebar"
import { useStore } from "@/lib/store"
import { theme } from "@/lib/theme"

const authState = vi.hoisted(() => ({
	user: { person: { name: "Ada Lovelace" } },
	own_employee_slug: "ada-lovelace" as string | null,
	own_client_slug: null as string | null,
}))

vi.mock("@inertiajs/react", () => ({
	Link: ({
		href,
		children,
		className,
	}: {
		href: string
		children: React.ReactNode
		className?: string
	}) => (
		<a href={ href } className={ className }>{ children }</a>
	),
}))

vi.mock("@/lib/hooks", () => ({
	usePageProps: () => ({
		auth: authState,
	}),
	usePermissions: () => ({
		can: () => false,
	}),
	useFeatures: () => ({
		enabled: () => false,
	}),
	useLocation: () => ({
		paths: [""],
	}),
}))

vi.mock("@/layouts/AppLayout/Sidebar/UserMenu", () => ({
	UserMenu: () => <div>User Menu</div>,
}))

vi.mock("@/layouts/AppLayout/ToggleSidebarButton", () => ({
	ToggleSidebarButton: () => <button type="button">Toggle</button>,
}))

function renderSidebar() {
	useStore.setState({ sidebarOpen: true, collapsedMenus: {} })

	return render(
		<MantineProvider theme={ theme } defaultColorScheme="light">
			<AppShell navbar={ { width: 210, breakpoint: "sm" } }>
				<Sidebar />
			</AppShell>
		</MantineProvider>,
	)
}

describe("Sidebar user name link", () => {
	beforeEach(() => {
		cleanup()
		localStorage.clear()
		useStore.setState({ sidebarOpen: true, collapsedMenus: {} })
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

	it("links the user's name to their employee show page when own_employee_slug is present", () => {
		authState.own_employee_slug = "ada-lovelace"
		authState.own_client_slug = null
		renderSidebar()

		expect(screen.getByRole("link", { name: "Ada Lovelace" })).toHaveAttribute("href", "/employees/ada-lovelace")
	})

	it("links the user's name to their client show page when own_client_slug is present", () => {
		authState.own_employee_slug = null
		authState.own_client_slug = "ada-lovelace"
		renderSidebar()

		expect(screen.getByRole("link", { name: "Ada Lovelace" })).toHaveAttribute("href", "/clients/ada-lovelace")
	})

	it("renders the user's name as plain text when neither slug is present", () => {
		authState.own_employee_slug = null
		authState.own_client_slug = null
		renderSidebar()

		expect(screen.getByText("Ada Lovelace")).toBeInTheDocument()
		expect(screen.queryByRole("link", { name: "Ada Lovelace" })).toBeNull()
	})
})
