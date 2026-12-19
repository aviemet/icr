import { MantineProvider } from "@mantine/core"
import { ModalsProvider } from "@mantine/modals"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { cleanup, render, screen } from "@testing-library/react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { DepartmentTable } from "@/domains/Settings/Departments/Table"
import { theme } from "@/lib/theme"

vi.mock("@inertiajs/react", () => ({
	router: {
		get: vi.fn(),
		patch: vi.fn(),
		visit: vi.fn(),
		reload: vi.fn(),
	},
}))

const records: Schema.EmployeeDepartmentsIndex[] = [
	{
		id: "1",
		slug: "hourly",
		name: "Hourly",
		description: "Front line care",
		position: 0,
		created_at: new Date("2024-01-01"),
		updated_at: new Date("2024-01-01"),
	},
	{
		id: "2",
		slug: "executive",
		name: "Executive",
		position: 1,
		created_at: new Date("2024-01-01"),
		updated_at: new Date("2024-01-01"),
	},
]

function renderTable(tableRecords: Schema.EmployeeDepartmentsIndex[]) {
	const queryClient = new QueryClient()

	return render(
		<MantineProvider theme={ theme } defaultColorScheme="dark">
			<ModalsProvider>
				<QueryClientProvider client={ queryClient }>
					<DepartmentTable records={ tableRecords } />
				</QueryClientProvider>
			</ModalsProvider>
		</MantineProvider>,
	)
}

describe("DepartmentTable", () => {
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

	it("renders department rows in order", () => {
		renderTable(records)

		expect(screen.getByText("Hourly")).toBeInTheDocument()
		expect(screen.getByText("Executive")).toBeInTheDocument()
	})

	it("shows empty state when there are no departments", () => {
		renderTable([])

		expect(screen.getByText("No departments yet. Create one to get started.")).toBeInTheDocument()
	})
})
