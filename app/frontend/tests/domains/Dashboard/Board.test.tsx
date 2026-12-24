import { MantineProvider } from "@mantine/core"
import { ModalsProvider } from "@mantine/modals"
import { cleanup, render, screen } from "@testing-library/react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { DashboardBoard } from "@/domains/Dashboard"
import { theme } from "@/lib/theme"

vi.mock("react-i18next", () => ({
	useTranslation: () => ({
		t: (key: string, options?: Record<string, string | number>) => {
			if(key === "views.dashboard.command_center") return `${options?.company ?? ""} Command Center`
			if(key === "views.dashboard.time.total_hours") return `${options?.hours ?? 0} Hours`
			if(key === "views.dashboard.time.total_hours_week") return "Total hours tracked this week"
			if(key === "views.dashboard.time.my_hours_week") return "Your hours this week"
			if(key === "views.dashboard.staffing.open_shifts") return "Open shifts to fill"
			if(key === "views.dashboard.staffing.title") return "Staffing (next 30 days)"
			if(key === "views.dashboard.my_schedule.title") return "My Schedule"
			if(key === "views.dashboard.activity.item_employee") return `New employee: ${options?.name ?? ""}`
			return key
		},
	}),
	initReactI18next: { type: "3rdParty", init: () => {} },
}))

vi.mock("@inertiajs/react", () => ({
	Link: ({ children, href, ...props }: { children?: React.ReactNode, href: string }) => (
		<a href={ href } { ...props }>{ children }</a>
	),
	usePage: () => ({
		props: {
			settings: { company_name: "ICR SLS" },
			auth: { user: { person: { name: "Ada Lovelace" } }, own_employee_slug: "ada-lovelace" },
		},
	}),
}))

const permissionsState = {
	can: (_resource?: string, _action?: string) => true,
}

vi.mock("@/lib/hooks", () => ({
	usePageProps: () => ({
		settings: { company_name: "ICR SLS" },
		auth: { user: { person: { name: "Ada Lovelace" } }, own_employee_slug: "ada-lovelace" },
	}),
	usePermissions: () => ({
		can: (resource: string, action: string) => permissionsState.can(resource, action),
	}),
	useFeatures: () => ({ enabled: () => false }),
}))

function buildDashboard(overrides: Partial<Schema.DashboardStats> = {}): Schema.DashboardStats {
	return {
		active_client_count: 4,
		inactive_client_count: 0,
		active_team_count: 2,
		hiring_pipeline_count: 3,
		pending_timesheet_count: 1,
		open_shift_count: 0,
		staffing_visible: true,
		week_tracked_hours: 40.5,
		pending_terminations: [],
		my_shifts: [],
		open_shifts: [],
		activity_items: [
			{ id: "emp-1", kind: "employee", name: "Lawrence Schultz" } as Schema.DashboardStatsActivityItem,
		],
		...overrides,
	}
}

describe("DashboardBoard", () => {
	beforeEach(() => {
		cleanup()
		permissionsState.can = () => true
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

	it("renders tracked hours and activity for payroll viewers", () => {
		render(
			<MantineProvider theme={ theme }>
				<ModalsProvider>
					<DashboardBoard dashboard={ buildDashboard() } />
				</ModalsProvider>
			</MantineProvider>,
		)

		expect(screen.getByRole("link", { name: /Total hours tracked this week\s*40\.5/i })).toHaveAttribute("href", "/payroll")
		expect(screen.getByText("New employee: Lawrence Schultz")).toBeInTheDocument()
	})

	it("renders open shifts with alert count and schedule links", () => {
		render(
			<MantineProvider theme={ theme }>
				<ModalsProvider>
					<DashboardBoard
						dashboard={ buildDashboard({
							open_shift_count: 2,
							open_shifts: [
								{
									client_name: "Maria Santos",
									client_slug: "maria-santos",
									starts_at: "2026-11-21T09:00:00Z",
									ends_at: "2026-11-21T17:00:00Z",
								},
							],
						}) }
					/>
				</ModalsProvider>
			</MantineProvider>,
		)

		const openShiftLinks = screen.getAllByRole("link", { name: /Open shifts to fill/i })
		expect(openShiftLinks[0]).toHaveAttribute("href", "/clients/maria-santos/schedule")
		expect(screen.getByText("Maria Santos")).toBeInTheDocument()
	})

	it("renders my schedule for attendants without staffing visibility", () => {
		permissionsState.can = () => false

		render(
			<MantineProvider theme={ theme }>
				<ModalsProvider>
					<DashboardBoard
						dashboard={ buildDashboard({
							staffing_visible: false,
							open_shift_count: 0,
							open_shifts: [],
							activity_items: [],
							my_shifts: [
								{
									shift_id: "mine-1",
									client_name: "Arthur Considine",
									client_slug: "arthur-considine",
									service_type_name: "Regular",
									starts_at: "2026-11-21T09:00:00Z",
									ends_at: "2026-11-21T17:00:00Z",
									shift_notes_allowed: true,
									note_status: "missing",
								},
								{
									shift_id: "leave-1",
									client_name: "Vacation",
									service_type_name: "Vacation",
									starts_at: "2026-11-22T09:00:00Z",
									ends_at: "2026-11-22T17:00:00Z",
									shift_notes_allowed: false,
									note_status: "missing",
								},
							],
						}) }
					/>
				</ModalsProvider>
			</MantineProvider>,
		)

		const noteLinks = screen.getAllByRole("link", { name: "views.shifts.note.add_note" })
		expect(noteLinks).toHaveLength(1)
		expect(noteLinks[0]).toHaveAttribute("href", "/shifts/mine-1")
		expect(screen.getByRole("link", { name: /Arthur Considine/ })).toHaveAttribute(
			"href",
			"/clients/arthur-considine/schedule?date=2026-11-21&shift_id=mine-1",
		)
		expect(screen.getByRole("link", { name: /Vacation/ })).toHaveAttribute(
			"href",
			"/employees/ada-lovelace/schedule?date=2026-11-22&shift_id=leave-1",
		)
		expect(screen.queryByText("Staffing (next 30 days)")).not.toBeInTheDocument()
	})

	it("renders pending terminations", () => {
		render(
			<MantineProvider theme={ theme }>
				<ModalsProvider>
					<DashboardBoard
						dashboard={ buildDashboard({
							pending_terminations: [
								{
									id: "emp-2",
									slug: "waldo-heathcote",
									name: "Waldo Heathcote",
									inactive_at: new Date("2026-04-20T23:59:59Z"),
								},
							],
						}) }
					/>
				</ModalsProvider>
			</MantineProvider>,
		)

		expect(screen.getByText("Waldo Heathcote")).toBeInTheDocument()
	})
})
