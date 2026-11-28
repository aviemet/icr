import { MantineProvider } from "@mantine/core"
import { cleanup, render, screen } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { IhssBudgetSummary } from "@/features/Ihss/IhssBudgetSummary"
import { theme } from "@/lib/theme"

vi.mock("react-i18next", () => ({
	useTranslation: () => ({
		t: (key: string) => {
			const labels: Record<string, string> = {
				"views.pay_periods.ihss.budget.authorized": "Monthly authorized",
				"views.pay_periods.ihss.budget.month_used": "Used this month",
				"views.pay_periods.ihss.budget.period_used": "Used this period",
				"views.pay_periods.ihss.budget.remaining": "Remaining",
			}
			return labels[key] ?? key
		},
	}),
}))

describe("IhssBudgetSummary", () => {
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

	it("renders authorized, used, period used, and remaining", () => {
		render(
			<MantineProvider theme={ theme }>
				<IhssBudgetSummary
					label="Roscoe"
					budget={ { authorized: 40, used: 12, remaining: 28 } }
					periodUsed={ 6 }
				/>
			</MantineProvider>,
		)

		expect(screen.getByText("Roscoe")).toBeInTheDocument()
		expect(screen.getByText("Monthly authorized")).toBeInTheDocument()
		expect(screen.getByText("40.00")).toBeInTheDocument()
		expect(screen.getByText("Used this month")).toBeInTheDocument()
		expect(screen.getByText("12.00")).toBeInTheDocument()
		expect(screen.getByText("Used this period")).toBeInTheDocument()
		expect(screen.getByText("6.00")).toBeInTheDocument()
		expect(screen.getByText("Remaining")).toBeInTheDocument()
		expect(screen.getByText("28.00")).toBeInTheDocument()
	})

	it("renders nothing without a budget", () => {
		render(
			<MantineProvider theme={ theme }>
				<IhssBudgetSummary budget={ null } />
			</MantineProvider>,
		)

		expect(screen.queryByText("Monthly authorized")).not.toBeInTheDocument()
		expect(screen.queryByText("Remaining")).not.toBeInTheDocument()
	})
})
