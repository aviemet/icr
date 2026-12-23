import { MantineProvider } from "@mantine/core"
import { cleanup, render, screen } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { ClientReviewBoard } from "@/domains/PayPeriods/ClientReviewBoard"
import { theme } from "@/lib/theme"

vi.mock("react-i18next", () => ({
	useTranslation: () => ({
		t: (key: string) => {
			const labels: Record<string, string> = {
				"views.clients.show.title": "Client",
				"views.pay_periods.client_show.help": "Choose an employee",
				"views.pay_periods.client_show.employee_label": "Employee",
				"views.pay_periods.client_show.employee_placeholder": "Choose an employee",
				"views.pay_periods.client_show.no_employees": "No employees",
				"views.pay_periods.client_show.back_to_clients": "Back to clients",
				"views.pay_periods.client_show.finalized_locked": "Locked",
				"views.timesheets.employee_review.date": "Date",
				"views.timesheets.employee_review.in_out_times": "In / Out Times",
				"views.timesheets.employee_review.hours": "Hours",
				"views.timesheets.employee_review.miles": "Miles",
				"views.timesheets.employee_review.shift_type": "Shift Type",
				"views.timesheets.employee_review.ihss": "IHSS",
				"views.timesheets.employee_review.ot": "OT",
				"views.timesheets.employee_review.exception": "Exception",
				"views.timesheets.employee_review.actions": "Actions",
				"views.timesheets.employee_review.client_calendar": "Client calendar",
				"views.timesheets.employee_review.employee_calendar": "Employee calendar",
				"views.timesheets.employee_review.no_shifts": "No shifts",
				"views.timesheets.index.no_value": "--",
				"views.pay_periods.ihss.budget.authorized": "Monthly authorized",
				"views.pay_periods.ihss.budget.month_used": "Used this month",
				"views.pay_periods.ihss.budget.period_used": "Used this period",
				"views.pay_periods.ihss.budget.remaining": "Remaining",
			}
			return labels[key] ?? key
		},
	}),
}))

vi.mock("@inertiajs/react", () => ({
	Link: ({ children, href, ...props }: { children?: React.ReactNode, href: string }) => (
		<a href={ href } { ...props }>{ children }</a>
	),
	router: {
		get: vi.fn(),
		patch: vi.fn(),
		post: vi.fn(),
		visit: vi.fn(),
	},
}))

vi.mock("@mantine/modals", () => ({
	useModals: () => ({
		openConfirmModal: vi.fn(),
		updateModal: vi.fn(),
		closeModal: vi.fn(),
	}),
}))

vi.mock("@/queries/calendarEvents/mutations", () => ({
	useUpdateCalendarEvent: () => ({
		mutateAsync: vi.fn(),
	}),
}))

vi.mock("@/components/Inputs/Dropdowns", () => ({
	ServiceTypesDropdown: () => <div>Service type</div>,
}))

function periodClient(ihssAuthorizedHours?: number): Schema.ClientsPersisted {
	return {
		id: "client-1",
		slug: "roscoe-morgan",
		name: "Roscoe Morgan",
		first_name: "Roscoe",
		last_name: "Morgan",
		full_name: "Roscoe Morgan",
		person_id: "person-1",
		person: { id: "person-1", name: "Roscoe Morgan" } as Schema.PeoplePersisted,
		color_mappings: {},
		custom_attendant_colors: false,
		requires_24_hour_coverage: true,
		created_at: new Date("2024-03-01"),
		updated_at: new Date("2024-03-01"),
		ihss_authorized_hours: ihssAuthorizedHours,
	}
}

function reviewShift(): Schema.ShiftsReview {
	return {
		id: "occurrence-1",
		calendar_event_id: "event-1",
		client_id: "client-1",
		client_name: "Roscoe Morgan",
		client_slug: "roscoe-morgan",
		created_at: new Date("2024-03-18T12:00:00Z"),
		employee_id: "employee-1",
		employee_name: "Carlton Ortiz",
		ends_at: new Date("2024-03-18T18:00:00Z"),
		ihss: true,
		is_recurring: false,
		shift_note_status: "missing",
		shift_notes_allowed: false,
		shift_note_required_missing: false,
		shift_note_submitted_late: false,
		service_type: {
			id: "st-1",
			active: true,
			assignable: true,
			allows_shift_notes: false,
			billable: true,
			counts_toward_coverage: true,
			color: "#15803D",
			name: "Regular",
			payable: true,
			position: 0,
			requires_notes: false,
			slug: "regular",
			system: false,
			tracks_mileage: false,
		},
		service_type_id: "st-1",
		shift_id: "shift-1",
		starts_at: new Date("2024-03-18T12:00:00Z"),
		updated_at: new Date("2024-03-18T12:00:00Z"),
	}
}

function renderBoard(mode: "shift" | "period") {
	return render(
		<MantineProvider theme={ theme }>
			<ClientReviewBoard
				payPeriodId="period-1"
				payPeriodSlug="2024-03-16"
				periodDates={ ["2024-03-16T00:00:00-07:00", "2024-03-31T23:59:59-07:00"] }
				finalized={ false }
				canFacilitatorApprove={ false }
				periodClient={ periodClient(40) }
				periodEmployees={ [
					{ id: "employee-1", name: "Carlton Ortiz", slug: "carlton-ortiz" },
				] }
				shifts={ [reviewShift()] }
				shiftExceptionReasons={ {} }
				shiftOtHours={ {} }
				employeeClientHours={ {
					"employee-1": {
						regular_hours: 6,
						ot_hours: 0,
						double_time_hours: 0,
						ihss_hours: 4,
					},
				} }
				ihssAssignmentMode={ mode }
				canEditIhss
			/>
		</MantineProvider>,
	)
}

describe("ClientReviewBoard IHSS column", () => {
	beforeEach(() => {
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

	afterEach(() => {
		cleanup()
	})

	it("shows the IHSS column in shift assignment mode", () => {
		renderBoard("shift")

		expect(screen.getByRole("columnheader", { name: "IHSS" })).toBeInTheDocument()
	})

	it("hides the IHSS column in period assignment mode", () => {
		renderBoard("period")

		expect(screen.queryByRole("columnheader", { name: "IHSS" })).not.toBeInTheDocument()
	})

	it("shows the engine client-slice hours in the review footer", () => {
		renderBoard("shift")

		expect(screen.getByText("6.00 hrs")).toBeInTheDocument()
		expect(screen.getByText("4.00 hrs")).toBeInTheDocument()
	})
})
