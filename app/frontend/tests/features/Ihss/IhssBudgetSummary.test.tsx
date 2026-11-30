import { MantineProvider } from "@mantine/core"
import { cleanup, render, screen } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { IhssBudgetSummary } from "@/features/Ihss/IhssBudgetSummary"
import { theme } from "@/lib/theme"

vi.mock("react-i18next", () => ({
	useTranslation: () => ({
		t: (key: string) => key,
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

	it("renders budget figures for a labeled client", () => {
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
		expect(screen.getByText("40.00")).toBeInTheDocument()
		expect(screen.getByText("12.00")).toBeInTheDocument()
		expect(screen.getByText("6.00")).toBeInTheDocument()
		expect(screen.getByText("28.00")).toBeInTheDocument()
	})

	it("renders nothing without a budget", () => {
		render(
			<MantineProvider theme={ theme }>
				<IhssBudgetSummary label="Roscoe" budget={ null } />
			</MantineProvider>,
		)

		expect(screen.queryByText("Roscoe")).not.toBeInTheDocument()
	})
})
