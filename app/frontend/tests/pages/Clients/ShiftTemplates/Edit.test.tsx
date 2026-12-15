import { MantineProvider } from "@mantine/core"
import { cleanup, render, screen } from "@testing-library/react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { Routes } from "@/lib"
import { theme } from "@/lib/theme"
import EditShiftTemplate from "@/pages/Clients/ShiftTemplates/Edit"
import EditHouseholdShiftTemplate from "@/pages/Households/ShiftTemplates/Edit"

vi.mock("@inertiajs/react", async (importOriginal) => {
	const actual = await importOriginal<typeof import("@inertiajs/react")>()
	return {
		...actual,
		Head: ({ children }: { children?: React.ReactNode }) => <>{ children }</>,
	}
})

vi.mock("@/components", async () => {
	const actual = await vi.importActual<typeof import("@/components")>("@/components")
	return {
		...actual,
		Page: ({ children }: { children?: React.ReactNode }) => <div data-testid="page">{ children }</div>,
	}
})

vi.mock("@/domains/Clients/ShiftTemplates/TemplatePatternCalendar", () => ({
	TemplatePatternCalendar: () => null,
}))

const recordedAt = new Date("2026-01-01")

function scheduleClient(overrides: Partial<Schema.ClientsSchedule> = {}): Schema.ClientsSchedule {
	return {
		id: "client-1",
		clients_attendants: [],
		color_mappings: {},
		created_at: recordedAt,
		current_manager: {
			id: "emp-1",
			name: "Facilitator",
		} as Schema.EmployeesPersisted,
		custom_attendant_colors: false,
		first_name: "Shanita",
		full_name: "Shanita Kutch",
		last_name: "Kutch",
		name: "Shanita Kutch",
		person: {
			id: "person-1",
			name: "Shanita Kutch",
		} as Schema.PeoplePersisted,
		person_id: "person-1",
		requires_24_hour_coverage: false,
		shift_templates: [],
		slug: "shanita-kutch",
		support_contacts: [],
		updated_at: recordedAt,
		...overrides,
	}
}

function shiftTemplate(): Schema.ShiftTemplatesEdit {
	return {
		id: "template-1",
		created_at: recordedAt,
		name: "Weekly Schedule",
		shift_template_entries: [],
		updated_at: recordedAt,
	}
}

describe("Edit shift template", () => {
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

	it("cancels client edit back to the templates tab", () => {
		const client = scheduleClient()

		render(
			<MantineProvider theme={ theme } defaultColorScheme="dark">
				<EditShiftTemplate
					client={ client }
					shift_template={ shiftTemplate() }
					directors={ [] }
				/>
			</MantineProvider>,
		)

		expect(screen.getByRole("link", { name: "Cancel" }))
			.toHaveAttribute("href", Routes.client(client.slug, { tab: "templates" }))
	})

	it("cancels household edit back to the household templates tab", () => {
		const member = scheduleClient()
		const household: Schema.HouseholdsSchedule = {
			id: "household-1",
			clients: [member],
			created_at: recordedAt,
			current_memberships: [],
			name: "Kutch House",
			shift_templates: [],
			slug: "kutch-house",
			updated_at: recordedAt,
		}

		render(
			<MantineProvider theme={ theme } defaultColorScheme="dark">
				<EditHouseholdShiftTemplate
					household={ household }
					household_members={ [member] }
					shift_template={ shiftTemplate() }
					directors={ [] }
				/>
			</MantineProvider>,
		)

		expect(screen.getByRole("link", { name: "Cancel" }))
			.toHaveAttribute("href", Routes.household(household.slug, { tab: "templates" }))
	})
})
