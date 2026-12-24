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

const pagePropsState = vi.hoisted(() => ({ ownEmployeeId: null as string | null }))

vi.mock("@/lib/hooks", async (importOriginal) => {
	const actual = await importOriginal<typeof import("@/lib/hooks")>()
	return {
		...actual,
		usePageProps: () => ({ auth: { own_employee_id: pagePropsState.ownEmployeeId } }),
		useFeatures: () => ({ enabled: () => false }),
		usePermissions: () => ({ can: () => false }),
	}
})

const shiftNoteState = vi.hoisted(() => ({
	body: "<p>Existing narrative</p>",
	status: "submitted",
	canEdit: false,
	attestationRequired: false,
	mutate: vi.fn(),
}))

vi.mock("@/queries/shifts", () => ({
	useShiftNotes: () => ({
		data: {
			notes: [{
				client_id: "client-id",
				client_name: "Client Name",
				shift_note: {
					id: "note-1",
					shift_id: "shift-1",
					client_id: "client-id",
					body: shiftNoteState.body,
					client_response: "",
					concern_reported: false,
					follow_up_notes: "",
					status: shiftNoteState.status,
					submitted_late: false,
				},
				legacy_note: null,
				can_edit: shiftNoteState.canEdit,
				attestation_required: shiftNoteState.attestationRequired,
			}],
		},
		isLoading: false,
		isError: false,
	}),
	useUpdateShiftNote: () => ({ mutate: shiftNoteState.mutate, isPending: false, isError: false }),
}))

interface TestWrapperProps {
	children: React.ReactNode
}

beforeEach(() => {
	cleanup()
	pagePropsState.ownEmployeeId = null
	shiftNoteState.body = "<p>Existing narrative</p>"
	shiftNoteState.status = "submitted"
	shiftNoteState.canEdit = false
	shiftNoteState.attestationRequired = false
	shiftNoteState.mutate.mockClear()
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
			<MantineProvider env="test">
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
	it("shows the event title for all-day non-shift events", async () => {
		const user = userEvent.setup()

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

		expect(screen.getByText("views.clients.schedule.popover.all_day")).toBeInTheDocument()
		expect(screen.queryByText("views.clients.schedule.popover.open_shift")).not.toBeInTheDocument()
		expect(screen.getByRole("button", { name: "views.clients.schedule.popover.actions" })).toBeInTheDocument()

		await user.click(screen.getByRole("button", { name: "views.clients.schedule.popover.actions" }))

		expect(await screen.findByRole("menuitem", { name: "Edit views.clients.schedule.popover.event" }, { timeout: 3000 })).toBeInTheDocument()
		expect(screen.queryByRole("menuitem", { name: "Edit views.clients.schedule.popover.shift" })).not.toBeInTheDocument()
		expect(screen.queryByRole("menuitem", { name: "views.clients.schedule.popover.copy_shift" })).not.toBeInTheDocument()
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

		await user.click(screen.getByRole("button", { name: "views.clients.schedule.popover.actions" }))
		await user.click(await screen.findByRole("menuitem", { name: "Edit views.clients.schedule.popover.shift" }, { timeout: 3000 }))

		await waitFor(() => {
			expect(screen.getByRole("button", { name: "Save Shift" })).toBeInTheDocument()
		})
		expect(screen.queryByText("views.clients.schedule.event_form.edit_recurring_body")).not.toBeInTheDocument()
	})

	it("opens the note viewer inside the popover for a submitted note", async () => {
		const user = userEvent.setup()

		render(
			<EventPopoverContent
				event={ {
					id: "shift-event-1",
					title: "Client Name",
					start: new Date("2026-01-01T09:00:00.000Z"),
					end: new Date("2026-01-01T15:00:00.000Z"),
					resources: {
						client: { id: "client-id", slug: "client-slug", name: "Client Name", full_name: "Client Full Name" },
						employee: { slug: "employee-slug", name: "Employee Name" },
						shift: {
							id: "shift-1",
							employee_id: "employee-1",
							service_type_id: "regular",
							service_type_name: "Regular",
							shift_note_status: "submitted",
							shift_notes_allowed: true,
						},
						event_notes: { text: "" },
					},
				} }
				localizer={ localizer }
				primaryResource="client"
			/>,
			{ wrapper: TestWrapper }
		)

		await user.click(screen.getByRole("button", { name: "views.shifts.note.view_note" }))

		expect(await screen.findByText("Existing narrative")).toBeInTheDocument()

		await user.click(screen.getByRole("button", { name: "views.shifts.note.back" }))

		expect(screen.getByRole("button", { name: "views.shifts.note.view_note" })).toBeInTheDocument()
	})

	const renderAssignedNoteEditor = () => {
		pagePropsState.ownEmployeeId = "employee-1"
		shiftNoteState.body = ""
		shiftNoteState.status = "draft"
		shiftNoteState.canEdit = true

		render(
			<EventPopoverContent
				event={ {
					id: "shift-event-2",
					title: "Client Name",
					start: new Date("2026-01-01T09:00:00.000Z"),
					end: new Date("2026-01-01T15:00:00.000Z"),
					resources: {
						client: { id: "client-id", slug: "client-slug", name: "Client Name", full_name: "Client Full Name" },
						employee: { slug: "employee-slug", name: "Employee Name" },
						shift: {
							id: "shift-1",
							employee_id: "employee-1",
							service_type_id: "regular",
							service_type_name: "Regular",
							shift_note_status: "missing",
							shift_notes_allowed: true,
						},
						event_notes: { text: "" },
					},
				} }
				localizer={ localizer }
				primaryResource="client"
			/>,
			{ wrapper: TestWrapper }
		)
	}

	it("submits the note without an attestation step when the agency does not require one", async () => {
		const user = userEvent.setup()
		renderAssignedNoteEditor()

		await user.click(screen.getByRole("button", { name: "views.shifts.note.add_note" }))

		expect(await screen.findByRole("button", { name: "views.shifts.note.submit" })).toBeEnabled()
		expect(screen.queryByText("views.clients.schedule.popover.hours:")).not.toBeInTheDocument()
		expect(screen.queryByRole("checkbox", { name: "views.shifts.note.attestation_label" })).not.toBeInTheDocument()

		await user.click(screen.getByRole("button", { name: "views.shifts.note.submit" }))

		expect(shiftNoteState.mutate).toHaveBeenCalledWith(expect.objectContaining({
			client_id: "client-id",
			status: "submitted",
		}))
	})

	it("gates submission on the attestation when the agency requires one", async () => {
		const user = userEvent.setup()
		shiftNoteState.attestationRequired = true
		renderAssignedNoteEditor()

		await user.click(screen.getByRole("button", { name: "views.shifts.note.add_note" }))

		expect(await screen.findByRole("button", { name: "views.shifts.note.submit" })).toBeDisabled()

		await user.click(screen.getByRole("checkbox", { name: "views.shifts.note.attestation_label" }))
		await user.click(screen.getByRole("button", { name: "views.shifts.note.submit" }))

		expect(shiftNoteState.mutate).toHaveBeenCalledWith(expect.objectContaining({
			client_id: "client-id",
			status: "submitted",
			attestation: true,
		}))
	})

	it("copies the shift from the actions menu when copying is allowed", async () => {
		const user = userEvent.setup()
		const onCopyShift = vi.fn()

		render(
			<EventPopoverContent
				event={ {
					id: "shift-event-copy",
					title: "Client Name",
					start: new Date(2026, 0, 1, 8, 0),
					end: new Date(2026, 0, 1, 16, 0),
					resources: {
						client: { id: "client-id", slug: "client-slug", name: "Client Name", full_name: "Client Full Name" },
						employee: { id: "employee-id", slug: "employee-slug", name: "Employee Name" },
						shift: {
							id: "shift-1",
							employee_id: "employee-id",
							service_type_id: "regular",
							service_type_name: "Regular",
						},
						event_notes: { text: "Bring lunch" },
					},
				} }
				localizer={ localizer }
				primaryResource="client"
				canCopyShift={ true }
				onCopyShift={ onCopyShift }
			/>,
			{ wrapper: TestWrapper }
		)

		expect(screen.queryByRole("menuitem", { name: "views.clients.schedule.popover.copy_shift" })).not.toBeInTheDocument()

		await user.click(screen.getByRole("button", { name: "views.clients.schedule.popover.actions" }))

		expect(await screen.findByText("Edit views.clients.schedule.popover.shift")).toBeInTheDocument()
		expect(screen.getByText("views.clients.schedule.popover.view_shift").closest("a")).toHaveAttribute("href", "/shifts/shift-1")
		expect(screen.getByText("Delete views.clients.schedule.popover.shift")).toBeInTheDocument()

		await user.click(screen.getByText("views.clients.schedule.popover.copy_shift"))

		expect(onCopyShift).toHaveBeenCalledWith(expect.objectContaining({
			employeeId: "employee-id",
			supportContactId: "",
			serviceTypeId: "regular",
			clientIds: ["client-id"],
			notes: "Bring lunch",
			assigneeLabel: "Employee Name",
		}))
	})
})
