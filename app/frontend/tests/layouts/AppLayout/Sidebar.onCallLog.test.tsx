import { AppShell, MantineProvider } from "@mantine/core"
import { cleanup, render, screen } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { Sidebar } from "@/layouts/AppLayout/Sidebar"
import { useStore } from "@/lib/store"
import { theme } from "@/lib/theme"

const permissionState = vi.hoisted(() => ({
	allowed: true,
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

vi.mock("react-i18next", () => ({
	useTranslation: () => ({
		t: (key: string) => {
			if(key === "views.common.sidebar.on_call_log") return "E-Pager Log"
			if(key === "views.common.sidebar.dashboard") return "Dashboard"
			if(key === "views.common.sidebar.settings") return "Settings"
			return key
		},
	}),
	initReactI18next: { type: "3rdParty", init: () => {} },
}))

vi.mock("@/lib/hooks", () => ({
	usePageProps: () => ({
		auth: { user: { person: { name: "Ada Lovelace" } } },
	}),
	usePermissions: () => ({
		can: (resource: string, action: string) => (
			permissionState.allowed &&
			resource === "on_call/log_entries" &&
			action === "index"
		),
	}),
	useFeatures: () => ({
		enabled: () => false,
	}),
	useLocation: () => ({
		paths: ["on_call", "log"],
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

describe("Sidebar e-pager log visibility", () => {
	beforeEach(() => {
		cleanup()
		localStorage.clear()
		permissionState.allowed = true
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

	afterEach(() => {
		cleanup()
	})

	it("shows the e-pager log link for users who can index log entries", () => {
		renderSidebar()

		const link = screen.getByRole("link", { name: "E-Pager Log" })
		expect(link).toHaveAttribute("href", "/on_call/log")
		expect(link.closest(".nav-link")).toHaveClass("active")
	})

	it("hides the e-pager log link when the user cannot index log entries", () => {
		permissionState.allowed = false
		renderSidebar()

		expect(screen.queryByRole("link", { name: "E-Pager Log" })).not.toBeInTheDocument()
	})
})
