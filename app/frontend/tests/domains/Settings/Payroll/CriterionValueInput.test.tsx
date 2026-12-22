import { MantineProvider } from "@mantine/core"
import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { CriterionValueInput } from "@/domains/Settings/Payroll/Form/OvertimeExemptions/CriterionValueInput"
import { theme } from "@/lib/theme"

const serviceTypeOptions = [
	{ value: "regular", label: "Regular" },
	{ value: "overnight", label: "Overnight" },
]

function renderInput(props: React.ComponentProps<typeof CriterionValueInput>) {
	return render(
		<MantineProvider theme={ theme } env="test">
			<CriterionValueInput { ...props } />
		</MantineProvider>
	)
}

describe("CriterionValueInput", () => {
	beforeEach(() => {
		Object.defineProperty(window, "matchMedia", {
			writable: true,
			value: vi.fn().mockImplementation((query: string) => ({
				matches: false,
				media: query,
				onchange: null,
				addListener: vi.fn(),
				removeListener: vi.fn(),
				addEventListener: vi.fn(),
				removeEventListener: vi.fn(),
				dispatchEvent: vi.fn(),
			})),
		})
	})

	afterEach(cleanup)

	it("emits a clamped numeric duration value, keeping the operator", async () => {
		const onChange = vi.fn()
		renderInput({ field: "duration", condition: { operator: "greater_than", value: 0 }, serviceTypeOptions, onChange })

		const input = screen.getByRole("textbox")
		await userEvent.clear(input)
		await userEvent.type(input, "8")

		expect(onChange).toHaveBeenLastCalledWith({ operator: "greater_than", value: 8 })
	})

	it("replaces only the edited side of a duration range", async () => {
		const onChange = vi.fn()
		renderInput({ field: "duration", condition: { operator: "between", value: [4, 8] }, serviceTypeOptions, onChange })

		const [minInput, maxInput] = screen.getAllByRole("textbox")
		expect(minInput).toHaveValue("4")
		expect(maxInput).toHaveValue("8")

		await userEvent.clear(maxInput)
		await userEvent.type(maxInput, "9")

		expect(onChange).toHaveBeenLastCalledWith({ operator: "between", value: [4, 9] })
	})

	it("replaces only the edited side of a time range", () => {
		const onChange = vi.fn()
		const { container } = renderInput({
			field: "start_time",
			condition: { operator: "between", value: ["08:00", "17:00"] },
			serviceTypeOptions,
			onChange,
		})

		const [startInput, endInput] = container.querySelectorAll("input[type='time']")
		fireEvent.change(endInput, { target: { value: "18:30" } })

		expect(startInput).toHaveValue("08:00")
		expect(onChange).toHaveBeenLastCalledWith({ operator: "between", value: ["08:00", "18:30"] })
	})

	it("emits a single time for an equals operator", () => {
		const onChange = vi.fn()
		const { container } = renderInput({
			field: "end_time",
			condition: { operator: "equals", value: "17:00" },
			serviceTypeOptions,
			onChange,
		})

		fireEvent.change(container.querySelector("input[type='time']")!, { target: { value: "20:15" } })

		expect(onChange).toHaveBeenLastCalledWith({ operator: "equals", value: "20:15" })
	})

	it("selects several service types for the 'in' operator", async () => {
		const onChange = vi.fn()
		renderInput({ field: "service_type", condition: { operator: "in", value: ["regular"] }, serviceTypeOptions, onChange })

		await userEvent.click(screen.getByRole("combobox"))
		await userEvent.click(await screen.findByRole("option", { name: "Overnight", hidden: true }))

		expect(onChange).toHaveBeenLastCalledWith({ operator: "in", value: ["regular", "overnight"] })
	})

	it("selects one service type for the equals operator", async () => {
		const onChange = vi.fn()
		renderInput({ field: "service_type", condition: { operator: "equals", value: "" }, serviceTypeOptions, onChange })

		await userEvent.click(screen.getByRole("combobox"))
		await userEvent.click(await screen.findByRole("option", { name: "Regular", hidden: true }))

		expect(onChange).toHaveBeenLastCalledWith({ operator: "equals", value: "regular" })
	})
})
