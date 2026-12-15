import { MantineProvider } from "@mantine/core"
import { ModalsProvider } from "@mantine/modals"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { cleanup, render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import dayjs from "dayjs"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { CalendarProvider } from "@/components/Calendar"
import { dayJsLocalizer } from "@/components/Calendar/lib/localizers"
import { EventPopoverContent } from "@/domains/Clients/EventPopoverContent"
import { datetime } from "@/lib/formatters"

const localizer = dayJsLocalizer(dayjs)

interface TestWrapperProps {
	children: React.ReactNode
}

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

function TestWrapper({ children }: TestWrapperProps) {
	const queryClient = new QueryClient({
		defaultOptions: {
			queries: { retry: false },
			mutations: { retry: false },
		},
	})

	return (
		<QueryClientProvider client={ queryClient }>
			<MantineProvider>
				<ModalsProvider>
					<CalendarProvider
						value={ {
							date: new Date(),
							events: [],
							draftEvents: [],
							upsertDraftEvent: () => {},
							patchDraftEvent: () => {},
							removeDraftEvent: () => {},
							closePopover: () => {},
							localizer,
							handleViewChange: () => {},
							handleDateChange: () => {},
							onClick: () => {},
							resourcesById: new Map(),
							groupByResource: false,
							maxEvents: Infinity,
							prevDate: new Date(),
							currentView: "month",
							getEventTitle: (event) => event.title,
						} }
					>
						{ children }
					</CalendarProvider>
				</ModalsProvider>
			</MantineProvider>
		</QueryClientProvider>
	)
}

vi.mock("react-i18next", () => ({
	useTranslation: () => ({
		t: (key: string) => {
			if(key === "views.clients.schedule.event_form.save_shift") return "Save Shift"
			return key
		},
	}),
}))

describe("EventPopoverContent", () => {
	it("shows the event title for all-day non-shift events", () => {
		render(
			<EventPopoverContent
				event={ {
					id: "all-day-1",
					title: "All Day Event #1",
					start: new Date("2026-01-01T00:00:00.000Z"),
					end: new Date("2026-01-01T23:59:59.000Z"),
					allDay: true,
					open: false,
					countsTowardDailyTotal: false,
					resources: {
						client: {
							id: "client-id",
							slug: "client-slug",
							name: "Client Name",
							full_name: "Client Full Name",
						},
						employee: {},
					},
				} }
				localizer={ localizer }
			/>,
			{ wrapper: TestWrapper }
		)

		expect(screen.getByText("All Day Event #1")).toBeInTheDocument()
		expect(screen.getByText("views.clients.schedule.popover.all_day")).toBeInTheDocument()
		expect(screen.queryByText("views.clients.schedule.popover.open_shift")).not.toBeInTheDocument()
		expect(screen.getByRole("button", { name: "Edit views.clients.schedule.popover.event" })).toBeInTheDocument()
		expect(screen.queryByRole("button", { name: "Edit views.clients.schedule.popover.shift" })).not.toBeInTheDocument()
	})

	it("shows the service type, mileage and notes for a shift", () => {
		render(
			<EventPopoverContent
				event={ {
					id: "day-program-1",
					title: "Client Name",
					start: new Date("2026-01-01T09:00:00.000Z"),
					end: new Date("2026-01-01T15:00:00.000Z"),
					resources: {
						client: { id: "client-id", slug: "client-slug", name: "Client Name", full_name: "Client Full Name" },
						employee: { slug: "employee-slug", name: "Employee Name" },
						shift: { service_type_id: "day-program", service_type_name: "Day Program", mileage: "12.5" },
						event_notes: { text: "Bring lunch" },
					},
				} }
				localizer={ localizer }
				primaryResource="client"
			/>,
			{ wrapper: TestWrapper }
		)

		expect(screen.getByText("Day Program")).toBeInTheDocument()
		expect(screen.getByText("12.5")).toBeInTheDocument()
		expect(screen.getByText("Bring lunch")).toBeInTheDocument()
		expect(screen.getByText(datetime.dateTimeShort(new Date("2026-01-01T09:00:00.000Z")))).toBeInTheDocument()
		expect(screen.getByText(datetime.dateTimeShort(new Date("2026-01-01T15:00:00.000Z")))).toBeInTheDocument()
	})

	it("shows the category name for non-shift events and hides zero mileage", () => {
		render(
			<EventPopoverContent
				event={ {
					id: "appointment-1",
					title: "Dentist",
					start: new Date("2026-01-01T09:00:00.000Z"),
					end: new Date("2026-01-01T10:00:00.000Z"),
					resources: {
						client: { id: "client-id", slug: "client-slug", name: "Client Name", full_name: "Client Full Name" },
						employee: {},
						shift: { service_type_id: "", service_type_name: "", mileage: "0.0" },
						category: { slug: "appointment", name: "Appointment" },
						event_notes: { text: "" },
					},
				} }
				localizer={ localizer }
			/>,
			{ wrapper: TestWrapper }
		)

		expect(screen.getByText("Appointment")).toBeInTheDocument()
		expect(screen.queryByText("views.clients.schedule.popover.mileage:")).not.toBeInTheDocument()
		expect(screen.queryByText("views.clients.schedule.popover.notes:")).not.toBeInTheDocument()
	})

	it("shows both client and employee when client is primary", () => {
		render(
			<EventPopoverContent
				event={ {
					id: "1",
					title: "Client Name",
					start: new Date("2026-01-01T09:00:00.000Z"),
					end: new Date("2026-01-01T10:00:00.000Z"),
					resources: {
						client: {
							id: "client-id",
							slug: "client-slug",
							name: "Client Name",
							full_name: "Client Full Name",
						},
						employee: {
							slug: "employee-slug",
							name: "Employee Name",
						},
					},
				} }
				localizer={ localizer }
				primaryResource="client"
			/>,
			{ wrapper: TestWrapper }
		)

		expect(screen.getByText("Client Full Name")).toBeInTheDocument()
		expect(screen.getByText("Employee Name")).toBeInTheDocument()
	})

	it("opens the edit form immediately for recurring events", async () => {
		const user = userEvent.setup()

		render(
			<EventPopoverContent
				event={ {
					id: "master-1__occ",
					title: "Client Name",
					start: new Date("2026-01-08T09:00:00.000Z"),
					end: new Date("2026-01-08T10:00:00.000Z"),
					resources: {
						client: {
							id: "client-id",
							slug: "client-slug",
							name: "Client Name",
							full_name: "Client Full Name",
						},
						employee: {
							id: "employee-id",
							slug: "employee-slug",
							name: "Employee Name",
						},
						recurrence: {
							masterId: "master-1",
							occurrenceStartsAt: "2026-01-08T09:00:00.000Z",
							isRecurring: true,
							patterns: [
								{ recurring_type: "weekly", offset: 1, day_of_week: 4 },
							],
						},
					},
				} }
				localizer={ localizer }
				primaryResource="client"
			/>,
			{ wrapper: TestWrapper }
		)

		await user.click(screen.getByRole("button", { name: /edit/i }))

		await waitFor(() => {
			expect(screen.getByRole("button", { name: "Save Shift" })).toBeInTheDocument()
		})
		expect(screen.queryByText("views.clients.schedule.event_form.edit_recurring_body")).not.toBeInTheDocument()
	})
})
