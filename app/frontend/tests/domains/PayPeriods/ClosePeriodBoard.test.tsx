import { MantineProvider } from "@mantine/core"
import { cleanup, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { ClosePeriodBoard, type CloseSummary } from "@/domains/PayPeriods/ClosePeriodBoard"
import { theme } from "@/lib/theme"

const { post } = vi.hoisted(() => ({
	post: vi.fn(),
}))

vi.mock("react-i18next", () => ({
	useTranslation: () => ({
		t: (key: string, options?: Record<string, string | number>) => {
			if(key === "views.pay_periods.close.for_period") return `For ${options?.range}`
			if(key === "views.pay_periods.index.summary.approved") {
				return `${options?.approved} / ${options?.total}`
			}
			if(key === "views.timesheets.index.summary_hours") return `${options?.count} hrs`
			return key
		},
	}),
}))

vi.mock("@inertiajs/react", () => ({
	Link: ({ children, href, ...props }: { children?: React.ReactNode, href: string }) => (
		<a href={ href } { ...props }>{ children }</a>
	),
	router: {
		post,
	},
}))

const summaryFixture = (overrides: Partial<CloseSummary> = {}): CloseSummary => ({
	total_count: 2,
	approved_count: 1,
	pending_count: 1,
	flagged_count: 0,
	facilitator_pending_shift_count: 3,
	total_hours: 40,
	regular_hours: 36,
	ot_hours: 3,
	double_time_hours: 1,
	overtime_hours: 4,
	company_hours: 28,
	ihss_hours: 12,
	...overrides,
})

describe("ClosePeriodBoard", () => {
	beforeEach(() => {
		post.mockReset()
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

	it("disables close when a readiness gate fails", () => {
		render(
			<MantineProvider theme={ theme }>
				<ClosePeriodBoard
					payPeriodSlug="2024-03-16"
					periodDates={ ["2024-03-16T00:00:00-07:00", "2024-03-31T23:59:59-07:00"] }
					canFinalize={ false }
					finalizeBlockedReason="pending_approvals"
					readinessChecklist={ [
						{ key: "period_ended", passed: true },
						{ key: "all_approved", passed: false },
					] }
					summary={ summaryFixture() }
				/>
			</MantineProvider>,
		)

		expect(screen.getByText("views.pay_periods.close.explain_title")).toBeInTheDocument()
		expect(screen.getByText("views.pay_periods.close.gate_failed")).toBeInTheDocument()
		expect(screen.getByText("36.00 hrs")).toBeInTheDocument()
		expect(screen.getByText("12.00 hrs")).toBeInTheDocument()
		expect(screen.getByRole("button", { name: "views.pay_periods.close.commit" })).toBeDisabled()
	})

	it("posts finalize when close is ready", async () => {
		const user = userEvent.setup()

		render(
			<MantineProvider theme={ theme }>
				<ClosePeriodBoard
					payPeriodSlug="2024-03-16"
					periodDates={ ["2024-03-16T00:00:00-07:00", "2024-03-31T23:59:59-07:00"] }
					canFinalize
					readinessChecklist={ [
						{ key: "period_ended", passed: true },
						{ key: "all_approved", passed: true },
					] }
					summary={ summaryFixture({
						approved_count: 2,
						pending_count: 0,
						ot_hours: 1.5,
						double_time_hours: 0,
						overtime_hours: 1.5,
					}) }
				/>
			</MantineProvider>,
		)

		const commit = screen.getByRole("button", { name: "views.pay_periods.close.commit" })
		expect(commit).toBeEnabled()
		await user.click(commit)

		expect(post).toHaveBeenCalledWith(
			"/payroll/periods/2024-03-16/finalize",
			{},
			expect.objectContaining({ onFinish: expect.any(Function) }),
		)
	})
})
