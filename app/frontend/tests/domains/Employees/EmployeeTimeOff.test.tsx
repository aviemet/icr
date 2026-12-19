import { MantineProvider } from "@mantine/core"
import { cleanup, render, screen } from "@testing-library/react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { EmployeeTimeOff } from "@/domains/Employees/TimeOff"
import { theme } from "@/lib/theme"

vi.mock("react-i18next", () => ({
	useTranslation: () => ({
		t: (key: string) => key,
	}),
}))

vi.mock("@inertiajs/react", async importOriginal => ({
	...(await importOriginal<typeof import("@inertiajs/react")>()),
	Link: ({ children, href, ...props }: { children?: React.ReactNode, href: string }) => (
		<a href={ href } { ...props }>{ children }</a>
	),
}))

function buildRequest(overrides: Partial<Schema.TimeOffRequestsIndex> = {}): Schema.TimeOffRequestsIndex {
	return {
		id: "request-1",
		created_at: "2026-01-01T09:00:00Z",
		employee: { id: "employee-1", full_name: "Ada Lovelace", name: "Ada Lovelace" } as Schema.EmployeesMember,
		employee_id: "employee-1",
		ends_at: "2026-02-02T17:00:00Z",
		hours: 16,
		hours_per_day: 8,
		kind: "pto",
		starts_at: "2026-02-01T09:00:00Z",
		status: "pending",
		...overrides,
	}
}

function renderTimeOff({ requests = [], ...props }: Omit<React.ComponentProps<typeof EmployeeTimeOff>, "employee" | "requests"> & { requests?: Schema.TimeOffRequestsIndex[] }) {
	return render(
		<MantineProvider theme={ theme }>
			<EmployeeTimeOff employee={ { id: "employee-1" } } requests={ requests } { ...props } />
		</MantineProvider>,
	)
}

describe("EmployeeTimeOff", () => {
	beforeEach(() => {
		cleanup()
		Object.defineProperty(window, "matchMedia", {
			writable: true,
			value: () => ({
				matches: false,
				addListener: () => undefined,
				removeListener: () => undefined,
				addEventListener: () => undefined,
				removeEventListener: () => undefined,
				dispatchEvent: () => false,
			}),
		})
	})

	it("links Record Leave to the new request page preselected for this employee", () => {
		renderTimeOff({ requests: [buildRequest()], canRecord: true, currentEmployeeId: "manager-1" })

		const recordCta = screen.getByText("views.time_off.index.record_cta").closest("a")
		expect(recordCta?.getAttribute("href")).toContain("record_leave=true")
		expect(recordCta?.getAttribute("href")).toContain("employee_id=employee-1")
		expect(screen.queryByText("views.time_off.index.request_cta")).toBeNull()
	})

	it("links Request Time Off for the employee themselves", () => {
		renderTimeOff({ requests: [buildRequest()], canCreate: true, currentEmployeeId: "employee-1" })

		const requestCta = screen.getByText("views.time_off.index.request_cta").closest("a")
		expect(requestCta?.getAttribute("href")).toContain("/time_off/new")
		expect(screen.queryByText("views.time_off.index.record_cta")).toBeNull()
	})

	it("hides both CTAs when the viewer can neither request nor record leave", () => {
		renderTimeOff({ requests: [] })

		expect(screen.queryByText("views.time_off.index.request_cta")).toBeNull()
		expect(screen.queryByText("views.time_off.index.record_cta")).toBeNull()
		expect(screen.getByText("views.employees.show.time_off.empty")).toBeTruthy()
	})
})
