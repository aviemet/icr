import { router } from "@inertiajs/react"
import { MantineProvider } from "@mantine/core"
import { cleanup, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { Form, Submit } from "@/components/Form"
import { CheckboxGroup } from "@/components/Inputs/CheckboxGroup"
import { theme } from "@/lib/theme"

describe("CheckboxGroup", () => {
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

	it("submits the checked values as an array, keeping values that have no visible checkbox", async () => {
		const user = userEvent.setup()
		const patchSpy = vi.spyOn(router, "patch").mockImplementation(() => {})

		render(
			<MantineProvider theme={ theme }>
				<Form
					action="/test"
					method="patch"
					railsAttributes={ false }
					initialData={ { received_channels: { payroll: ["email", "sms"] } } }
				>
					<CheckboxGroup
						name="received_channels.payroll"
						options={ [{ value: "email", label: "Email" }] }
					/>
					<Submit>Save</Submit>
				</Form>
			</MantineProvider>,
		)

		await user.click(screen.getByRole("checkbox", { name: "Email" }))
		await user.click(screen.getByRole("button", { name: "Save" }))

		expect(patchSpy).toHaveBeenLastCalledWith("/test", { received_channels: { payroll: ["sms"] } }, expect.any(Object))
	})

	it("submits an empty array when every box is unchecked", async () => {
		const user = userEvent.setup()
		const patchSpy = vi.spyOn(router, "patch").mockImplementation(() => {})

		render(
			<MantineProvider theme={ theme }>
				<Form
					action="/test"
					method="patch"
					railsAttributes={ false }
					initialData={ { rules: { alert: { relationships: ["admins"] } } } }
				>
					<CheckboxGroup
						name="rules.alert.relationships"
						options={ [{ value: "admins", label: "Administrators" }] }
					/>
					<Submit>Save</Submit>
				</Form>
			</MantineProvider>,
		)

		await user.click(screen.getByRole("checkbox", { name: "Administrators" }))
		await user.click(screen.getByRole("button", { name: "Save" }))

		expect(patchSpy).toHaveBeenLastCalledWith("/test", { rules: { alert: { relationships: [] } } }, expect.any(Object))
	})
})
