import { MantineProvider } from "@mantine/core"
import { cleanup, render, screen } from "@testing-library/react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { OvertimeBreakdown } from "@/features/ScheduleAlerts/OvertimeBreakdown"
import { type OvertimeExplanation } from "@/features/ScheduleAlerts/previewScheduleAlerts"
import { theme } from "@/lib/theme"

vi.mock("react-i18next", () => ({
	useTranslation: () => ({
		t: (key: string, options?: Record<string, unknown>) => `${key}|${JSON.stringify(options ?? {})}`,
	}),
}))

const explanation: OvertimeExplanation = {
	policy: "standard",
	pay_period_starts_on: "2026-11-16",
	pay_period_ends_on: "2026-11-22",
	period_hours_before: 40,
	period_hours_after: 44,
	counted_hours_before: 40,
	counted_hours_after: 44,
	triggers: [
		{
			rule: "daily",
			date: "2026-11-21",
			threshold: 8,
			hours_before: 0,
			hours_after: 12,
			overtime_hours: 4,
			double_time_hours: 0,
		},
		{
			rule: "weekly",
			date: "2026-11-16",
			threshold: 40,
			hours_before: 40,
			hours_after: 44,
			overtime_hours: 4,
			double_time_hours: 0,
		},
	],
}

function renderBreakdown(value: OvertimeExplanation) {
	render(
		<MantineProvider theme={ theme }>
			<OvertimeBreakdown explanation={ value } />
		</MantineProvider>,
	)
}

describe("OvertimeBreakdown", () => {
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

	it("renders one line per triggering rule with its hours and threshold", () => {
		renderBreakdown(explanation)

		const weekly = screen.getByText(/overtime\.rules\.weekly\|/)
		expect(weekly.textContent).toContain("\"before\":40")
		expect(weekly.textContent).toContain("\"after\":44")
		expect(weekly.textContent).toContain("\"threshold\":40")
		expect(weekly.textContent).toContain("\"overtime\":4")
		expect(screen.getByText(/overtime\.rules\.daily\|/)).toBeInTheDocument()
	})

	it("shows the counted-hours line only when it differs from the scheduled hours", () => {
		renderBreakdown(explanation)
		expect(screen.queryByText(/counted_summary/)).not.toBeInTheDocument()

		cleanup()
		renderBreakdown({ ...explanation, counted_hours_after: 40 })
		expect(screen.getByText(/counted_summary/)).toBeInTheDocument()
	})
})
