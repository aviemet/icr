import { router } from "@inertiajs/react"
import { MantineProvider } from "@mantine/core"
import { cleanup, render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import React, { useState } from "react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { Form, Submit } from "@/components/Form"
import { MultiSelect, NumberInput, Select, TextInput } from "@/components/Inputs"
import { theme } from "@/lib/theme"

describe("components/Form/Form", () => {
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

	it("applies initialData to TextInput", () => {
		render(
			<MantineProvider theme={ theme } defaultColorScheme="dark">
				<Form
					action="/test"
					method="post"
					initialData={ { user: { email: "test@example.com" } } }
				>
					<TextInput name="user.email" label="Email" />
				</Form>
			</MantineProvider>,
		)

		expect(screen.getByLabelText("Email")).toHaveValue("test@example.com")
	})

	it("applies initialData to Select inputs and submits selected value", async () => {
		const user = userEvent.setup()
		const postSpy = vi.spyOn(router, "post").mockImplementation(() => {})

		render(
			<MantineProvider theme={ theme } defaultColorScheme="dark">
				<Form
					action="/test"
					method="post"
					railsAttributes={ false }
					initialData={ { settings: { payroll_period_type: "semi_monthly" } } }
				>
					<Select
						name="settings.payroll_period_type"
						label="Period interval"
						options={ [
							{ label: "Every 2 weeks", value: "bi_weekly" },
							{ label: "Semi Monthly", value: "semi_monthly" },
						] }
					/>
					<Submit>Save</Submit>
				</Form>
			</MantineProvider>,
		)

		expect(screen.getByRole("combobox")).toHaveValue("Semi Monthly")

		await user.click(screen.getByRole("button", { name: "Save" }))
		expect(postSpy).toHaveBeenCalledTimes(1)
		expect(postSpy.mock.calls[0][1]).toEqual({
			settings: { payroll_period_type: "semi_monthly" },
		})
	})

	it("applies initialData to NumberInput", () => {
		render(
			<MantineProvider theme={ theme } defaultColorScheme="dark">
				<Form
					action="/test"
					method="post"
					initialData={ { settings: { overtime_weekly_hours: 40 } } }
				>
					<NumberInput name="settings.overtime_weekly_hours" label="Weekly threshold" />
				</Form>
			</MantineProvider>,
		)

		expect(screen.getByLabelText("Weekly threshold")).toHaveValue("40")
	})

	it("applies initialData to MultiSelect inputs and submits array", async () => {
		const user = userEvent.setup()
		const postSpy = vi.spyOn(router, "post").mockImplementation(() => {})

		const { container } = render(
			<MantineProvider theme={ theme } defaultColorScheme="dark">
				<Form
					action="/test"
					method="post"
					railsAttributes={ false }
					initialData={ { training: { client_ids: ["client-1"] } } }
				>
					<MultiSelect
						name="training.client_ids"
						label="Clients"
						options={ [
							{ value: "client-1", label: "Ada Client" },
							{ value: "client-2", label: "Other Client" },
						] }
					/>
					<Submit>Save</Submit>
				</Form>
			</MantineProvider>,
		)

		expect(within(container).getByText("Ada Client")).toBeInTheDocument()

		await user.click(screen.getByRole("button", { name: "Save" }))
		expect(postSpy).toHaveBeenCalledTimes(1)
		expect(postSpy.mock.calls[0][1]).toEqual({
			training: { client_ids: ["client-1"] },
		})
	})

	it("defaults method to post", () => {
		render(
			<MantineProvider theme={ theme } defaultColorScheme="dark">
				<Form action="/test">
					<TextInput name="user.email" label="Email" />
				</Form>
			</MantineProvider>,
		)

		const form = document.querySelector("form")
		expect(form).not.toBeNull()
		expect(form?.getAttribute("method")?.toLowerCase()).toBe("post")
	})

	it("does not reset inputs when parent state changes initialData reference", async () => {
		const user = userEvent.setup()

		function TestForm() {
			const [externalVersion, setExternalVersion] = useState(0)

			return (
				<>
					<button type="button" onClick={ () => setExternalVersion((current) => current + 1) }>
						Bump external state
					</button>
					<Form
						action="/test"
						method="post"
						initialData={ {
							user: {
								email: "test@example.com",
								version: externalVersion,
							},
						} }
					>
						<TextInput name="user.email" label="Email" />
					</Form>
				</>
			)
		}

		render(
			<MantineProvider theme={ theme } defaultColorScheme="dark">
				<TestForm />
			</MantineProvider>,
		)

		const emailInput = await screen.findByLabelText("Email")
		expect(emailInput).toHaveValue("test@example.com")

		await user.clear(emailInput)
		await user.type(emailInput, "edited@example.com")
		expect(emailInput).toHaveValue("edited@example.com")

		await user.click(screen.getByRole("button", { name: "Bump external state" }))

		await waitFor(() => {
			expect(emailInput).toHaveValue("edited@example.com")
		})
	})
})
