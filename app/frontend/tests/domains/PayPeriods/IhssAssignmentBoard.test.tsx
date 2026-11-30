import { MantineProvider } from "@mantine/core"
import { cleanup, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { Form } from "@/components/Form"
import { IhssAssignmentBoard } from "@/domains/PayPeriods/IhssAssignmentBoard"
import { theme } from "@/lib/theme"

vi.mock("react-i18next", () => ({
	useTranslation: () => ({
		t: (key: string) => {
			const labels: Record<string, string> = {
				"views.pay_periods.ihss.title": "IHSS assignments",
				"views.pay_periods.ihss.help": "Enter IHSS hours.",
				"views.pay_periods.ihss.over_authorized": "Over authorized",
				"views.pay_periods.ihss.employee": "Employee",
				"views.pay_periods.ihss.client": "Client",
				"views.pay_periods.ihss.worked": "Hours worked",
				"views.pay_periods.ihss.authorized": "Monthly authorized",
				"views.pay_periods.ihss.hours": "IHSS hours",
				"views.pay_periods.ihss.save": "Save IHSS Assignments",
				"views.pay_periods.ihss.back": "Back to Period",
				"views.pay_periods.ihss.empty": "No pairs",
				"views.pay_periods.ihss.above_worked": "(above hours worked)",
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
		patch: vi.fn(),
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
						months={ ["2024-03"] }
						monthUsage={ {
							"c1": {
								"2024-03": { authorized: 10, used: 4, remaining: 6 },
							},
						} }
						periodHoursByClient={ { c1: 4 } }
						assignmentRows={ [
							{
								employee_id: "e1",
								employee_name: "Alex",
								client_id: "c1",
								client_name: "Roscoe",
								hours: 4,
								authorized_hours: 10,
								worked_hours: 8,
							},
						] }
					/>
				</Form>
			</MantineProvider>,
		)

		expect(screen.getByText("6.00")).toBeInTheDocument()

		const input = screen.getByRole("textbox")
		await user.clear(input)
		await user.type(input, "7")

		expect(screen.getByText("3.00")).toBeInTheDocument()
	})
})
