import { MantineProvider } from "@mantine/core"
import { cleanup, render, screen } from "@testing-library/react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { Table, DataTable, type TableColumn } from "@/components"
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
		pathname: "/clients",
		path: "/clients",
		params: new URLSearchParams(),
		paramsAsJson: {},
		search: "",
	}),
}))

interface Row {
	id: string
	name: string
	phone: string
}

const records: Row[] = [
	{ id: "1", name: "Ada", phone: "510-555-0100" },
]

const columns: TableColumn<Row>[] = [
	{
		accessor: "name",
		title: "Name",
		render: (row) => row.name,
	},
	{
		accessor: "phone",
		title: "Phone",
		defaultHidden: true,
		render: (row) => row.phone,
	},
]

function renderTable(columnHide: Record<string, boolean> = {}) {
	return render(
		<MantineProvider theme={ theme } defaultColorScheme="dark">
			<Table.Provider model="clients" columnHide={ columnHide }>
				<DataTable
					columns={ columns }
					records={ records }
					model="clients"
					height="auto"
				/>
			</Table.Provider>
		</MantineProvider>,
	)
}

describe("DataTable default column visibility", () => {
	beforeEach(() => {
		cleanup()
		Object.defineProperty(window, "matchMedia", {
			writable: true,
			value: (query: string) => ({
				matches: true,
				media: query,
				onchange: null,
				addListener: () => {},
				removeListener: () => {},
				addEventListener: () => {},
				removeEventListener: () => {},
				dispatchEvent: () => false,
			}),
		})
	})

	it("keeps default-hidden columns out of the table until the user shows them", () => {
		renderTable()

		expect(screen.getByText("Ada")).toBeInTheDocument()
		expect(screen.queryByText("510-555-0100")).toBeNull()

		cleanup()
		renderTable({ phone: false })

		expect(screen.getByText("510-555-0100")).toBeInTheDocument()
	})
})
