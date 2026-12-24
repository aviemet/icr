import { MantineProvider } from "@mantine/core"
import { cleanup, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"

import { ReviewHoursTotals } from "@/domains/TimeSheets/ReviewHoursTotals"
import { theme } from "@/lib/theme"

vi.mock("react-i18next", () => ({
	useTranslation: () => ({
		t: (key: string) => key,
	}),
}))

describe("ReviewHoursTotals", () => {
	afterEach(() => {
		cleanup()
	})

	it("renders formatted hours for each total row", () => {
		render(
			<MantineProvider theme={ theme }>
				<ReviewHoursTotals
					rows={ [
						{ key: "regular", label: "Regular", hours: 24 },
						{ key: "ot", label: "Overtime", hours: 2.5 },
					] }
				/>
			</MantineProvider>,
		)

		expect(screen.getByText("24.00 hrs")).toBeInTheDocument()
		expect(screen.getByText("2.50 hrs")).toBeInTheDocument()
	})
})
