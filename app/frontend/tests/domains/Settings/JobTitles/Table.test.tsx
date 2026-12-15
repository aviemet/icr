import { MantineProvider } from "@mantine/core"
import { ModalsProvider } from "@mantine/modals"
import { cleanup, render, screen } from "@testing-library/react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { JobTitleTable } from "@/domains/Settings/JobTitles/Table"
import { theme } from "@/lib/theme"

vi.mock("@inertiajs/react", () => ({
	router: {
		get: vi.fn(),
		visit: vi.fn(),
		reload: vi.fn(),
	},
}))

vi.mock("@/lib/hooks/useLocation", () => ({
	useLocation: () => ({
		pathname: "/settings/job_titles",
		path: "/settings/job_titles",
		params: new URLSearchParams(),
		paramsAsJson: {},
	}),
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
		},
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
		created_at: new Date("2024-01-01"),
		updated_at: new Date("2024-01-01"),
	},
]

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

	it("renders a data table without pagination chrome", () => {
		const { container } = render(
			<MantineProvider theme={ theme } defaultColorScheme="dark">
				<ModalsProvider>
					<JobTitleTable records={ records } />
				</ModalsProvider>
			</MantineProvider>,
		)

		expect(container.querySelector(".mantine-datatable")).toBeInTheDocument()
		expect(screen.queryByText("rows per page")).not.toBeInTheDocument()
	})

	it("shows empty state when there are no job titles", () => {
		const { container } = render(
			<MantineProvider theme={ theme } defaultColorScheme="dark">
				<ModalsProvider>
					<JobTitleTable records={ [] } />
				</ModalsProvider>
			</MantineProvider>,
		)

		expect(container.querySelector(".mantine-datatable-empty-state")).toBeInTheDocument()
	})
})
