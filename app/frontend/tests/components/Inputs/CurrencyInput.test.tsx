import { router } from "@inertiajs/react"
import { MantineProvider } from "@mantine/core"
import { cleanup, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { Form, Submit } from "@/components/Form"
import { CurrencyInput } from "@/components/Inputs/CurrencyInput"
import { theme } from "@/lib/theme"

describe("CurrencyInput", () => {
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

	afterEach(() => {
		vi.restoreAllMocks()
	})

	it("formats the display while keeping a numeric form value", async () => {
		const user = userEvent.setup()
		const postSpy = vi.spyOn(router, "post").mockImplementation(() => {})

		render(
			<MantineProvider theme={ theme }>
				<Form
					action="/test"
					method="post"
					railsAttributes={ false }
					initialData={ { rate: "" } }
				>
					<CurrencyInput name="rate" label="Rate" />
					<Submit>Save</Submit>
				</Form>
			</MantineProvider>,
		)

		const input = screen.getByLabelText("Rate")
		await user.type(input, "1234567.89")

		expect(input).toHaveValue("1,234,567.89")

		await user.click(screen.getByRole("button", { name: "Save" }))
		expect(postSpy).toHaveBeenCalledWith("/test", { rate: 1234567.89 }, expect.any(Object))
	})

	it("uses locale-specific display separators when locale is overridden", async () => {
		const user = userEvent.setup()
		const postSpy = vi.spyOn(router, "post").mockImplementation(() => {})

		render(
			<MantineProvider theme={ theme }>
				<Form
					action="/test"
					method="post"
					railsAttributes={ false }
					initialData={ { rate: "" } }
				>
					<CurrencyInput name="rate" label="Rate" locale="de-DE" currency="EUR" />
					<Submit>Save</Submit>
				</Form>
			</MantineProvider>,
		)

		const input = screen.getByLabelText("Rate")
		await user.type(input, "1234567,89")

		expect(input).toHaveValue("1.234.567,89")

		await user.click(screen.getByRole("button", { name: "Save" }))
		expect(postSpy).toHaveBeenCalledWith("/test", { rate: 1234567.89 }, expect.any(Object))
	})

	it("reads amount and currency from a Money form value and submits numeric amount", async () => {
		const user = userEvent.setup()
		const postSpy = vi.spyOn(router, "post").mockImplementation(() => {})

		render(
			<MantineProvider theme={ theme }>
				<Form
					action="/test"
					method="post"
					railsAttributes={ false }
					initialData={ {
						rate: { amount: 22.5, cents: 2250, currency_iso: "USD" },
					} }
				>
					<CurrencyInput name="rate" label="Rate" />
					<Submit>Save</Submit>
				</Form>
			</MantineProvider>,
		)

		expect(screen.getByLabelText("Rate")).toHaveValue("22.5")
		expect(screen.getByText("$")).toBeInTheDocument()

		await user.click(screen.getByRole("button", { name: "Save" }))
		expect(postSpy).toHaveBeenCalledWith("/test", { rate: 22.5 }, expect.any(Object))
	})
})
