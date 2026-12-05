import { MantineProvider } from "@mantine/core"
import { cleanup, render, screen } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { IhssOverviewBoard } from "@/domains/PayPeriods/IhssOverviewBoard"
import { theme } from "@/lib/theme"

vi.mock("react-i18next", () => ({
	useTranslation: () => ({
		t: (key: string) => {
			const labels: Record<string, string> = {
				"views.pay_periods.ihss.title": "IHSS assignments",
				"views.pay_periods.ihss.help": "Choose a client",
				"views.pay_periods.ihss.client": "Client",
				"views.pay_periods.ihss.attendants": "Attendants",
				"views.pay_periods.ihss.worked": "Hours worked",
				"views.pay_periods.ihss.assigned": "Assigned this period",
				"views.pay_periods.ihss.authorized": "Monthly authorized",
				"views.pay_periods.ihss.remaining": "Remaining",
				"views.pay_periods.ihss.empty": "No clients",
				"views.pay_periods.ihss.back": "Back to Period",
				"views.pay_periods.ihss.no_authorization": "No monthly authorization",
				"views.pay_periods.ihss.tiles.clients": "Clients",
				"views.pay_periods.ihss.tiles.hours_assigned": "Hours assigned",
				"views.pay_periods.ihss.tiles.needing_hours": "Needing hours",
				"views.pay_periods.ihss.tiles.over_budget": "Over budget",
				"views.pay_periods.index.workflow.pending": "Pending",
				"views.pay_periods.index.workflow.closed": "Closed",
			}
			return labels[key] ?? key
		},
	}),
}))

vi.mock("@inertiajs/react", () => ({
	Link: ({ children, href, ...props }: { children?: React.ReactNode, href: string }) => (
		<a href={ href } { ...props }>{ children }</a>
	),
}))

describe("IhssOverviewBoard", () => {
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

	it("links an authorized client to that client's assignment page", () => {
		render(
			<MantineProvider theme={ theme }>
				<IhssOverviewBoard
					payPeriodSlug="2024-03-16"
					periodDates={ ["2024-03-16T00:00:00-07:00", "2024-03-31T23:59:59-07:00"] }
					finalized={ false }
					clientSummaries={ [
						{
							client_id: "c1",
							client_slug: "roscoe-morgan",
							client_name: "Roscoe Morgan",
							attendant_count: 2,
							worked_hours: 16,
							assigned_hours: 0,
							authorized_hours: 40,
							remaining_hours: 40,
							can_edit: true,
							over_authorized: false,
						},
					] }
				/>
			</MantineProvider>,
		)

		expect(screen.getByRole("link", { name: "Roscoe Morgan" })).toHaveAttribute(
			"href",
			"/payroll/periods/2024-03-16/ihss/clients/roscoe-morgan",
		)
	})
})
