import { MantineProvider } from "@mantine/core"
import { cleanup, render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import axios from "axios"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { Table } from "@/components"
import { ReviewRow } from "@/domains/TimeSheets/ReviewTable/ReviewRow"
import { theme } from "@/lib/theme"

vi.mock("axios", () => ({
	default: {
		patch: vi.fn(),
	},
}))

vi.mock("react-i18next", () => ({
	useTranslation: () => ({
		t: (key: string) => {
			const labels: Record<string, string> = {
				"views.timesheets.employee_review.ihss": "IHSS",
				"views.timesheets.employee_review.miles": "Miles",
				"views.timesheets.employee_review.client_calendar": "Client calendar",
				"views.timesheets.employee_review.employee_calendar": "Employee calendar",
				"views.timesheets.employee_review.times": "times",
				"views.timesheets.index.no_value": "--",
			}
			return labels[key] ?? key
		},
	}),
}))

vi.mock("@inertiajs/react", async importOriginal => ({
	...(await importOriginal<typeof import("@inertiajs/react")>()),
	router: {
		get: vi.fn(),
		patch: vi.fn(),
		post: vi.fn(),
		visit: vi.fn(),
	},
}))

vi.mock("@/lib/hooks", async importOriginal => ({
	...(await importOriginal<typeof import("@/lib/hooks")>()),
	usePermissions: () => ({ can: () => true }),
}))

vi.mock("@/queries/calendarEvents/mutations", () => ({
	useUpdateCalendarEvent: () => ({
		mutateAsync: vi.fn(),
	}),
}))

function reviewShift(overrides: Partial<Schema.ShiftsReview> = {}): Schema.ShiftsReview {
	return {
		id: "occurrence-1",
		calendar_event_id: "event-1",
		client_name: "Roscoe Morgan",
		client_slug: "roscoe-morgan",
		created_at: new Date("2024-03-18T12:00:00Z"),
		employee_id: "employee-1",
		employee_name: "Carlton Ortiz",
		ends_at: new Date("2024-03-18T18:00:00Z"),
		ihss: false,
		is_recurring: false,
		shift_note_status: "missing",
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
		...overrides,
		shift_notes_allowed: overrides.shift_notes_allowed ?? false,
		shift_note_required_missing: overrides.shift_note_required_missing ?? false,
		shift_note_submitted_late: overrides.shift_note_submitted_late ?? false,
	}
}

function visibleTimeInputs(container: HTMLElement, name: string): HTMLInputElement[] {
	const hidden = container.querySelector(`input[name='${name}']`)

	return Array.from(hidden?.parentElement?.querySelectorAll<HTMLInputElement>("input[type='text']") ?? [])
}

function allDisabled(inputs: HTMLInputElement[]): boolean {
	return inputs.length > 0 && inputs.every(input => input.disabled)
}

function allEnabled(inputs: HTMLInputElement[]): boolean {
	return inputs.length > 0 && inputs.every(input => !input.disabled)
}

function renderRow(
	shift: Schema.ShiftsReview,
	onIhssToggle: (delta: { ihss: boolean }) => void = () => {},
	ihssRemaining = 40,
	canEditTimes = false,
) {
	return render(
		<MantineProvider theme={ theme }>
			<Table>
				<Table.Body>
					<ReviewRow
						shift={ shift }
						shiftExceptionReasons={ {} }
						shiftOtHours={ {} }
						canEditTimes={ canEditTimes }
						onDelete={ () => {} }
						deleting={ false }
						employeeSlug="carlton-ortiz"
						payPeriodId="period-1"
						clientId="client-1"
						reloadHref="/reload"
						showClientColumn={ false }
						canFacilitatorApprove={ false }
						showIhss
						canEditIhss
						canEditShiftType={ false }
						ihssRemaining={ ihssRemaining }
						onIhssToggle={ onIhssToggle }
					/>
				</Table.Body>
			</Table>
		</MantineProvider>,
	)
}

describe("ReviewRow IHSS column", () => {
	beforeEach(() => {
		vi.mocked(axios.patch).mockReset()
	})

	afterEach(() => {
		cleanup()
	})

	it("renders a checked checkbox for IHSS shifts", () => {
		renderRow(reviewShift({ ihss: true }))

		expect(screen.getByRole("checkbox", { name: "IHSS" })).toBeChecked()
	})

	it("renders an unchecked checkbox for non-IHSS shifts", () => {
		renderRow(reviewShift({ ihss: false }))

		expect(screen.getByRole("checkbox", { name: "IHSS" })).not.toBeChecked()
	})

	it("toggles IHSS from the column checkbox", async () => {
		const user = userEvent.setup()
		const onIhssToggle = vi.fn()
		vi.mocked(axios.patch).mockResolvedValue({
			data: { ihss: true, shift_id: "shift-1" },
		})

		renderRow(reviewShift({ ihss: false }), onIhssToggle)

		await user.click(screen.getByRole("checkbox", { name: "IHSS" }))

		await waitFor(() => {
			expect(axios.patch).toHaveBeenCalledWith(
				expect.stringContaining("/payroll/shifts/shift-1/ihss"),
				expect.objectContaining({
					ihss: true,
					ihss_hours: null,
					pay_period_id: "period-1",
					client_id: "client-1",
				}),
			)
		})
		expect(onIhssToggle).toHaveBeenCalledWith({ ihss: true, shift_id: "shift-1" })
	})

	it("locks the start time when the shift began in an earlier pay period", async () => {
		const user = userEvent.setup()
		const { container } = render(
			<MantineProvider theme={ theme }>
				<Table>
					<Table.Body>
						<ReviewRow
							shift={ reviewShift({
								full_starts_at: new Date("2024-03-17T06:00:00Z"),
								full_ends_at: new Date("2024-03-18T18:00:00Z"),
							}) }
							shiftExceptionReasons={ {} }
							shiftOtHours={ {} }
							canEditTimes
							onDelete={ () => {} }
							deleting={ false }
							employeeSlug="carlton-ortiz"
							payPeriodId="period-1"
							reloadHref="/reload"
							showClientColumn={ false }
							canFacilitatorApprove={ false }
							showIhss={ false }
							canEditIhss={ false }
							canEditShiftType={ false }
						/>
					</Table.Body>
				</Table>
			</MantineProvider>,
		)

		await user.click(screen.getByRole("button", { name: "Edit times" }))

		expect(visibleTimeInputs(container, "start_time")).toSatisfy(allDisabled)
		expect(visibleTimeInputs(container, "end_time")).toSatisfy(allEnabled)
	})

	it("keeps the start time editable when the shift began in this pay period", async () => {
		const user = userEvent.setup()
		const { container } = render(
			<MantineProvider theme={ theme }>
				<Table>
					<Table.Body>
						<ReviewRow
							shift={ reviewShift() }
							shiftExceptionReasons={ {} }
							shiftOtHours={ {} }
							canEditTimes
							onDelete={ () => {} }
							deleting={ false }
							employeeSlug="carlton-ortiz"
							payPeriodId="period-1"
							reloadHref="/reload"
							showClientColumn={ false }
							canFacilitatorApprove={ false }
							showIhss={ false }
							canEditIhss={ false }
							canEditShiftType={ false }
						/>
					</Table.Body>
				</Table>
			</MantineProvider>,
		)

		await user.click(screen.getByRole("button", { name: "Edit times" }))

		expect(visibleTimeInputs(container, "start_time")).toSatisfy(allEnabled)
	})

	it("sends a clocked shift to its clock record instead of editing the schedule", () => {
		render(
			<MantineProvider theme={ theme }>
				<Table>
					<Table.Body>
						<ReviewRow
							shift={ reviewShift({
								clock_entry_id: "entry-1",
								scheduled_starts_at: new Date("2024-03-18T14:00:00Z"),
								scheduled_ends_at: new Date("2024-03-18T17:00:00Z"),
							}) }
							shiftExceptionReasons={ {} }
							shiftOtHours={ {} }
							canEditTimes
							onDelete={ () => {} }
							deleting={ false }
							employeeSlug="carlton-ortiz"
							payPeriodId="period-1"
							reloadHref="/reload"
							showClientColumn={ false }
							canFacilitatorApprove={ false }
							showIhss={ false }
							canEditIhss={ false }
							canEditShiftType={ false }
						/>
					</Table.Body>
				</Table>
			</MantineProvider>,
		)

		expect(screen.getByRole("link", { name: "views.timesheets.employee_review.clock_record" }))
			.toHaveAttribute("href", "/evv?entry=entry-1")
		expect(screen.queryByRole("button", { name: "Edit times" })).toBeNull()
		expect(screen.queryByRole("button", { name: "views.timesheets.employee_review.delete_shift" })).toBeNull()
	})

	it("links a finished shift with no clock record to its missing punch until the period is locked", () => {
		const shift = reviewShift({ clock_missing: true })
		renderRow(shift)
		expect(screen.queryByRole("link", { name: "views.timesheets.employee_review.add_clock_times" })).toBeNull()

		cleanup()
		renderRow(shift, () => {}, 40, true)

		expect(screen.getByRole("link", { name: "views.timesheets.employee_review.add_clock_times" }))
			.toHaveAttribute("href", "/evv?shift=shift-1")
	})

	it("posts mileage with occurrence_starts_at on blur", async () => {
		const user = userEvent.setup()
		vi.mocked(axios.patch).mockResolvedValue({
			data: { mileage: 9.5, shift_id: "shift-1" },
		})

		render(
			<MantineProvider theme={ theme }>
				<Table>
					<Table.Body>
						<ReviewRow
							shift={ reviewShift({
								occurrence_starts_at: new Date("2024-03-18T12:00:00Z"),
							}) }
							shiftExceptionReasons={ {} }
							shiftOtHours={ {} }
							canEditTimes
							onDelete={ () => {} }
							deleting={ false }
							employeeSlug="carlton-ortiz"
							payPeriodId="period-1"
							reloadHref="/reload"
							showClientColumn={ false }
							canFacilitatorApprove={ false }
							showIhss={ false }
							canEditIhss={ false }
							canEditShiftType={ false }
						/>
					</Table.Body>
				</Table>
			</MantineProvider>,
		)

		const input = screen.getByRole("textbox", { name: "Miles" })
		await user.clear(input)
		await user.type(input, "9.5")
		await user.tab()

		await waitFor(() => {
			expect(axios.patch).toHaveBeenCalledWith(
				expect.stringContaining("/payroll/shifts/shift-1/mileage"),
				expect.objectContaining({
					mileage: 9.5,
					pay_period_id: "period-1",
					occurrence_starts_at: expect.any(String),
				}),
			)
		})
	})
})
