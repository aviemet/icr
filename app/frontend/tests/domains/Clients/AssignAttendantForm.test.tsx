import { MantineProvider } from "@mantine/core"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { cleanup, render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { AssignAttendantForm } from "@/domains/Clients/Attendants/AssignAttendantForm"
import { theme } from "@/lib/theme"

const eligible = {
	id: "eligible-1",
	name: "Eligible Attendant",
	met_requirement_ids: ["req-1"],
	met_training_ids: ["training-1"],
	met_credential_types: [],
	met_matching_tag_ids: ["tag-1"],
	unmet_names: [],
}

const unmet = {
	id: "unmet-1",
	name: "Unmet Attendant",
	met_requirement_ids: [],
	met_training_ids: [],
	met_credential_types: [],
	met_matching_tag_ids: [],
	unmet_names: ["Protocol"],
}

vi.mock("react-i18next", () => ({
	useTranslation: () => ({
		t: (key: string, options?: { names?: string }) => {
			if(key === "views.clients.show.care.fields.unmet_suffix") {
				return `Missing: ${options?.names ?? ""}`
			}
			return key
		},
	}),
}))

vi.mock("@inertiajs/react", async () => {
	const actual = await vi.importActual<typeof import("@inertiajs/react")>("@inertiajs/react")
	return {
		...actual,
		router: {
			visit: vi.fn(),
			reload: vi.fn(),
		},
	}
})

vi.mock("@/queries", () => ({
	useGetClientAttendantOptions: () => ({
		data: {
			facets: {
				requirements: [{ id: "req-1", name: "Protocol" }],
				trainings: [
					{ id: "training-1", name: "Client Protocol", required: true },
					{ id: "training-2", name: "Optional Training", required: false },
				],
				credentials: [],
				matching_tags: [],
			},
			employees: [eligible, unmet],
			assigned: [],
		},
		isStale: false,
		refetch: vi.fn(),
	}),
}))

vi.mock("@/lib", async () => {
	const actual = await vi.importActual<typeof import("@/lib")>("@/lib")
	return {
		...actual,
		Routes: {
			...actual.Routes,
			clientAttendants: (slug: string) => `/clients/${slug}/attendants`,
		},
	}
})

describe("AssignAttendantForm", () => {
	beforeEach(() => {
		Element.prototype.scrollIntoView = vi.fn()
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

	it("defaults required client training filters on and soft-filters candidates", async () => {
		const user = userEvent.setup()
		const queryClient = new QueryClient()

		render(
			<QueryClientProvider client={ queryClient }>
				<MantineProvider theme={ theme } env="test">
					<AssignAttendantForm clientSlug="test-client" />
				</MantineProvider>
			</QueryClientProvider>,
		)

		await waitFor(() => {
			expect(screen.getByRole("checkbox", { name: "Client Protocol" })).toBeChecked()
		})
		expect(screen.getByRole("checkbox", { name: "Optional Training" })).not.toBeChecked()

		await user.click(screen.getByRole("combobox", { name: "views.clients.show.care.fields.attendant" }))
		expect(await screen.findByRole("option", { name: "Eligible Attendant", hidden: true })).toBeTruthy()
		expect(screen.queryByRole("option", {
			name: "Unmet Attendant (Missing: Protocol)",
			hidden: true,
		})).toBeNull()

		await user.click(screen.getByRole("button", { name: "views.clients.show.care.filters.clear" }))
		await user.click(screen.getByRole("combobox", { name: "views.clients.show.care.fields.attendant" }))

		expect(await screen.findByRole("option", {
			name: "Unmet Attendant (Missing: Protocol)",
			hidden: true,
		})).toBeTruthy()
		expect(screen.getByRole("option", {
			name: "Unmet Attendant (Missing: Protocol)",
			hidden: true,
		})).not.toHaveAttribute("aria-disabled", "true")
	})
})
