import { MantineProvider } from "@mantine/core"
import { cleanup, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import axios from "axios"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"


import { Form } from "@/components/Form"
import { IhssAssignmentBoard } from "@/domains/PayPeriods/IhssAssignmentBoard"
import { theme } from "@/lib/theme"

vi.mock("react-i18next", () => ({
	useTranslation: () => ({
		t: (key: string) => {
			const labels: Record<string, string> = {
				"views.pay_periods.ihss.over_authorized": "Over authorized",
				"views.pay_periods.ihss.over_worked": "Over worked",
				"views.pay_periods.ihss.employee": "Attendant",
				"views.pay_periods.ihss.worked": "Worked",
				"views.pay_periods.ihss.worked_overnight": "Overnight",
				"views.pay_periods.ihss.worked_day": "Day",
				"views.pay_periods.ihss.weekly_hours": "Weekly hours",
				"views.pay_periods.ihss.weeks_factor": "Weeks in period",
				"views.pay_periods.ihss.hours": "IHSS hours",
				"views.pay_periods.ihss.save": "Save Assignments",
				"views.pay_periods.ihss.clear": "Clear",
				"views.pay_periods.ihss.suggest": "Suggest Allocation",
				"views.pay_periods.ihss.apply_weekly": "Apply Weekly",
				"views.pay_periods.ihss.client_heading": "Allocate IHSS hours",
				"views.pay_periods.ihss.client_help": "Enter or fill IHSS hours for each attendant, then save.",
				"views.pay_periods.ihss.back_to_overview": "Back to IHSS assignments",
				"views.pay_periods.ihss.empty_client": "No attendants",
				"views.pay_periods.ihss.above_worked": "(over worked)",
				"views.pay_periods.ihss.tools.apply_weekly_help": "Scales weekly hours by weeks in this period.",
				"views.pay_periods.ihss.tools.suggest_help": "Shares remaining budget by hours worked.",
				"views.pay_periods.ihss.budget.authorized": "Authorized",
				"views.pay_periods.ihss.budget.month_used": "Used this month",
				"views.pay_periods.ihss.budget.period_used": "This period",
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
		patch: vi.fn(),
	},
}))

vi.mock("axios", () => ({
	default: {
		post: vi.fn(),
	},
}))

describe("IhssAssignmentBoard", () => {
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

	it("updates live remaining as assignment hours change", async () => {
		const user = userEvent.setup()

		render(
			<MantineProvider theme={ theme }>
				<Form action="/test" method="post" initialData={ {} }>
					<IhssAssignmentBoard
						payPeriodSlug="2024-03-16"
						periodDates={ ["2024-03-16T00:00:00-07:00", "2024-03-31T23:59:59-07:00"] }
						finalized={ false }
						clientId="c1"
						clientSlug="roscoe"
						clientName="Roscoe"
						authorizedHours={ 10 }
						remainingAuthorized={ 10 }
						maxHours={ 10 }
						usedOutsidePeriod={ 0 }
						assignmentRows={ [
							{
								employee_id: "e1",
								employee_name: "Alex",
								client_id: "c1",
								client_name: "Roscoe",
								hours: 4,
								authorized_hours: 10,
								worked_hours: 8,
								suggested_hours: 6,
								weekly_hours: 2,
							},
						] }
					/>
				</Form>
			</MantineProvider>,
		)

		expect(screen.getByText("6.00")).toBeInTheDocument()

		const hoursInput = screen.getByDisplayValue("4")
		await user.clear(hoursInput)
		await user.type(hoursInput, "7")

		expect(screen.getByText("3.00")).toBeInTheDocument()
	})

	it("fills claim hours from suggest and weekly apply actions", async () => {
		const user = userEvent.setup()

		render(
			<MantineProvider theme={ theme }>
				<Form action="/test" method="post" initialData={ {} }>
					<IhssAssignmentBoard
						payPeriodSlug="2024-03-16"
						periodDates={ ["2024-03-16T00:00:00-07:00", "2024-03-31T23:59:59-07:00"] }
						finalized={ false }
						clientId="c1"
						clientSlug="roscoe"
						clientName="Roscoe"
						authorizedHours={ 40 }
						remainingAuthorized={ 40 }
						maxHours={ 40 }
						usedOutsidePeriod={ 0 }
						periodWeeks={ 4 }
						assignmentRows={ [
							{
								employee_id: "e1",
								employee_name: "Alex",
								client_id: "c1",
								client_name: "Roscoe",
								hours: 0,
								authorized_hours: 40,
								worked_hours: 20,
								suggested_hours: 12,
								weekly_hours: 3,
							},
						] }
					/>
				</Form>
			</MantineProvider>,
		)

		await user.click(screen.getByRole("button", { name: "Suggest Allocation" }))
		expect(screen.getByDisplayValue("12")).toBeInTheDocument()

		vi.mocked(axios.post).mockResolvedValueOnce({
			status: 200,
			data: { hours: { e1: 12 } },
		})
		await user.click(screen.getByRole("button", { name: "Apply Weekly" }))
		expect(await screen.findByDisplayValue("12")).toBeInTheDocument()
	})

	it("scales apply weekly hours to fit remaining authorized budget", async () => {
		const user = userEvent.setup()

		render(
			<MantineProvider theme={ theme }>
				<Form action="/test" method="post" initialData={ {} }>
					<IhssAssignmentBoard
						payPeriodSlug="2024-03-16"
						periodDates={ ["2024-03-16T00:00:00-07:00", "2024-03-31T23:59:59-07:00"] }
						finalized={ false }
						clientId="c1"
						clientSlug="roscoe"
						clientName="Roscoe"
						authorizedHours={ 10 }
						remainingAuthorized={ 10 }
						maxHours={ 10 }
						usedOutsidePeriod={ 0 }
						periodWeeks={ 2 }
						assignmentRows={ [
							{
								employee_id: "e1",
								employee_name: "Alex",
								client_id: "c1",
								client_name: "Roscoe",
								hours: 0,
								authorized_hours: 10,
								worked_hours: 20,
								suggested_hours: 5,
								weekly_hours: 10,
							},
							{
								employee_id: "e2",
								employee_name: "Blair",
								client_id: "c1",
								client_name: "Roscoe",
								hours: 0,
								authorized_hours: 10,
								worked_hours: 20,
								suggested_hours: 5,
								weekly_hours: 10,
							},
						] }
					/>
				</Form>
			</MantineProvider>,
		)

		vi.mocked(axios.post).mockResolvedValueOnce({
			status: 200,
			data: { hours: { e1: 5, e2: 5 } },
		})
		await user.click(screen.getByRole("button", { name: "Apply Weekly" }))

		expect(screen.queryByText("Over authorized")).not.toBeInTheDocument()
		expect(await screen.findByText("0.00")).toBeInTheDocument()
		expect(screen.getAllByDisplayValue("5")).toHaveLength(2)

		await user.click(screen.getByRole("button", { name: "Clear" }))
		expect(screen.getAllByDisplayValue("0")).toHaveLength(2)
	})
})
