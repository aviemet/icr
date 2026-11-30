import { MantineProvider } from "@mantine/core"
import { cleanup, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { Form } from "@/components/Form"
import { IhssShiftCell } from "@/features/Ihss/IhssShiftCell"
import { theme } from "@/lib/theme"

vi.mock("react-i18next", () => ({
	useTranslation: () => ({
		t: (key: string, options?: Record<string, string>) => {
			if(key === "views.pay_periods.ihss.applied_of_requested") {
				return `Applied ${options?.applied} of ${options?.requested}`
			}
			if(key === "views.timesheets.employee_review.ihss") return "IHSS"
			return key
		},
	}),
}))

function renderCell(ui: React.ReactNode) {
	return render(
		<MantineProvider theme={ theme }>
			<Form action="/test" method="post" initialData={ {} }>
				{ ui }
			</Form>
		</MantineProvider>,
	)
}

describe("IhssShiftCell", () => {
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

	it("disables the checkbox when remaining authorization is exhausted", () => {
		renderCell(
			<IhssShiftCell
				checked={ false }
				durationHours={ 8 }
				disabled
				onToggle={ vi.fn() }
			/>,
		)

		expect(screen.getByRole("checkbox", { name: "IHSS" })).toBeDisabled()
	})

	it("shows the hours input when checked and reports applied shortfall", () => {
		renderCell(
			<IhssShiftCell
				checked
				requestedHours={ 8 }
				appliedHours={ 2 }
				durationHours={ 8 }
				onToggle={ vi.fn() }
			/>,
		)

		expect(screen.getByRole("textbox")).toBeInTheDocument()
		expect(screen.getByText("Applied 2.00 of 8.00")).toBeInTheDocument()
	})

	it("calls onToggle when the checkbox is checked", async () => {
		const user = userEvent.setup()
		const onToggle = vi.fn()

		renderCell(
			<IhssShiftCell
				checked={ false }
				durationHours={ 8 }
				onToggle={ onToggle }
			/>,
		)

		await user.click(screen.getByRole("checkbox", { name: "IHSS" }))

		expect(onToggle).toHaveBeenCalledWith({ ihss: true, ihssHours: null })
	})
})
