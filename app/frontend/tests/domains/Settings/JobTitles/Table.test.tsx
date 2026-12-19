import { MantineProvider } from "@mantine/core"
import { ModalsProvider } from "@mantine/modals"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { cleanup, render, screen } from "@testing-library/react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { JobTitleTable } from "@/domains/Settings/JobTitles/Table"
import { theme } from "@/lib/theme"

vi.mock("@inertiajs/react", () => ({
	router: {
		get: vi.fn(),
		patch: vi.fn(),
		visit: vi.fn(),
		reload: vi.fn(),
	},
}))

const records: Schema.EmployeeJobTitlesIndex[] = [
	{
		id: "1",
		slug: "attendant",
		name: "Attendant",
		description: "Frontline hourly employee",
		department_id: "d1",
		department: {
			slug: "hourly",
			name: "Hourly",
			description: "",
			position: 0,
		},
		position: 0,
		created_at: new Date("2024-01-01"),
		updated_at: new Date("2024-01-01"),
	},
	{
		id: "2",
		slug: "director",
		name: "Director",
		description: undefined,
		department_id: undefined,
		department: undefined,
		position: 1,
		created_at: new Date("2024-01-01"),
		updated_at: new Date("2024-01-01"),
	},
]

function renderTable(tableRecords: Schema.EmployeeJobTitlesIndex[]) {
	const queryClient = new QueryClient()

	return render(
		<MantineProvider theme={ theme } defaultColorScheme="dark">
			<ModalsProvider>
				<QueryClientProvider client={ queryClient }>
					<JobTitleTable records={ tableRecords } />
				</QueryClientProvider>
			</ModalsProvider>
		</MantineProvider>,
	)
}

describe("JobTitleTable", () => {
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

	it("renders job title rows grouped by department", () => {
		renderTable(records)

		expect(screen.getByText("Hourly")).toBeInTheDocument()
		expect(screen.getByText("Other")).toBeInTheDocument()
		expect(screen.getByText("Attendant")).toBeInTheDocument()
		expect(screen.getByText("Director")).toBeInTheDocument()
	})

	it("shows empty state when there are no job titles", () => {
		renderTable([])

		expect(screen.getByText("No job titles yet. Create one to get started.")).toBeInTheDocument()
	})
})
