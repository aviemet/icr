import { MantineProvider } from "@mantine/core"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { ClientShiftTemplatesButton } from "@/domains/Clients/ShiftTemplates/ClientShiftTemplatesButton"
import { Routes } from "@/lib"
import { theme } from "@/lib/theme"

vi.mock("react-i18next", () => ({
	useTranslation: () => ({
		t: (key: string) => key,
	}),
	initReactI18next: { type: "3rdParty", init: () => {} },
}))

vi.mock("@inertiajs/react", () => ({
	Link: ({ children, href, ...props }: { children?: React.ReactNode, href: string }) => (
		<a href={ href } { ...props }>{ children }</a>
	),
	router: {
		post: vi.fn(),
	},
}))

vi.mock("@/lib/hooks", async (importOriginal) => {
	const actual = await importOriginal<typeof import("@/lib/hooks")>()
	return {
		...actual,
		usePageProps: () => ({ settings: { first_day_of_week: 0 } }),
	}
})

describe("ClientShiftTemplatesButton", () => {
	beforeEach(() => {
		cleanup()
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

	it("opens apply on press and links the dropdown to the client templates page", async () => {
		const queryClient = new QueryClient({
			defaultOptions: { queries: { retry: false } },
		})
		const templatesHref = Routes.client("maria-santos", { tab: "templates" })

		render(
			<MantineProvider theme={ theme } defaultColorScheme="dark">
				<QueryClientProvider client={ queryClient }>
					<ClientShiftTemplatesButton
						canApply
						clients={ [{
							slug: "maria-santos",
							name: "Maria Santos",
							templates: [],
						}] }
						manageLinks={ [{
							href: templatesHref,
							label: "views.shift_templates.apply.manage",
						}] }
					/>
				</QueryClientProvider>
			</MantineProvider>,
		)

		fireEvent.click(screen.getByRole("button", { name: "views.shift_templates.index.title" }))
		expect(await screen.findByRole("dialog")).toBeInTheDocument()

		fireEvent.click(screen.getByRole("button", { name: "views.shift_templates.apply.manage" }))
		expect(await screen.findByRole("menuitem", { name: "views.shift_templates.apply.manage" }))
			.toHaveAttribute("href", templatesHref)
	})
})
