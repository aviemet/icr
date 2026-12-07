import { router } from "@inertiajs/react"
import { MantineProvider } from "@mantine/core"
import { ModalsProvider } from "@mantine/modals"
import { cleanup, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { type TableColumn } from "@/components"
import { EventCategoriesTable } from "@/domains/Settings/Calendar/EventCategories/EventCategoriesTable"
import { Routes } from "@/lib"
import { theme } from "@/lib/theme"

vi.mock("@inertiajs/react", () => ({
	router: {
		reload: vi.fn(),
		post: vi.fn(),
		delete: vi.fn(),
		patch: vi.fn(),
		get: vi.fn(),
	},
}))

vi.mock("@/components", async (importOriginal) => ({
	...(await importOriginal<typeof import("@/components")>()),
	DataTable: ({ columns, records }: { columns: Array<TableColumn<Schema.Category>>, records: Schema.Category[] }) => (
		<div>
			{ records.map((record) => (
				<div key={ record.id }>
					{ columns.map((column, index) => (
						<div key={ String(column.accessor) }>
							{ column.render ? column.render(record, index) : null }
						</div>
					)) }
				</div>
			)) }
		</div>
	),
}))

vi.mock("react-i18next", () => ({
	useTranslation: () => ({
		t: (key: string, options?: { name?: string }) => options?.name ? `${key}:${options.name}` : key,
	}),
}))

function category(overrides: Partial<Schema.Category>): Schema.Category {
	return {
		id: "1",
		name: "Shift",
		slug: "calendar-event-shift",
		system: true,
		active: true,
		in_use: true,
		counts_toward_coverage: true,
		...overrides,
	} as Schema.Category
}

const categories = [
	category({ id: "1", name: "Shift", slug: "calendar-event-shift", system: true }),
	category({ id: "2", name: "Training", slug: "training", system: false, counts_toward_coverage: false }),
	category({ id: "3", name: "Retired", slug: "retired", system: false, active: false }),
]

describe("EventCategoriesTable", () => {
	beforeEach(() => {
		cleanup()
		vi.clearAllMocks()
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
		render(
			<MantineProvider theme={ theme }>
				<ModalsProvider>
					<EventCategoriesTable categories={ categories } />
				</ModalsProvider>
			</MantineProvider>,
		)
	})

	it("offers edit and remove for active custom categories only", () => {
		expect(screen.getByRole("button", { name: "Edit Training" })).toBeInTheDocument()
		expect(screen.getByRole("button", { name: "Delete Training" })).toBeInTheDocument()
		expect(screen.queryByRole("button", { name: "Edit Shift" })).not.toBeInTheDocument()
		expect(screen.queryByRole("button", { name: "Delete Shift" })).not.toBeInTheDocument()
		expect(screen.queryByRole("button", { name: "Edit Retired" })).not.toBeInTheDocument()
	})

	it("lets system categories toggle coverage", async () => {
		const user = userEvent.setup()
		await user.click(screen.getByRole("switch", {
			name: "views.settings.calendar.event_categories_counts_toward_coverage_aria:Shift",
		}))
		expect(router.patch).toHaveBeenCalledWith(
			Routes.settingsEventCategory("calendar-event-shift"),
			{ category: { counts_toward_coverage: false } },
			{ preserveScroll: true },
		)
	})

	it("restores an archived category", async () => {
		const user = userEvent.setup()
		await user.click(screen.getByRole("button", { name: "views.settings.calendar.event_categories_restore" }))
		expect(router.patch).toHaveBeenCalledWith(
			Routes.settingsEventCategory("retired"),
			{ category: { active: true } },
			{ preserveScroll: true },
		)
	})
})
