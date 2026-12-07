import { router } from "@inertiajs/react"
import { MantineProvider } from "@mantine/core"
import { cleanup, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { Form, Submit } from "@/components/Form"
import { Switch } from "@/components/Inputs/Switch"
import { theme } from "@/lib/theme"

describe("Switch", () => {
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

	it("reflects a true initial form value and toggles off on click", async () => {
		const user = userEvent.setup()

		render(
			<MantineProvider theme={ theme }>
				<Form
					action="/test"
					method="patch"
					initialData={ { settings: { ihss_co_employer: true } } }
				>
					<Switch name="settings.ihss_co_employer" label="Co-employer" />
				</Form>
			</MantineProvider>,
		)

		const toggle = screen.getByRole("switch", { name: "Co-employer" })
		expect(toggle).toBeChecked()
		await user.click(toggle)
		expect(toggle).not.toBeChecked()
	})

	it("submits boolean true and false so an unchecked switch is persisted", async () => {
		const user = userEvent.setup()
		const patchSpy = vi.spyOn(router, "patch").mockImplementation(() => {})

		render(
			<MantineProvider theme={ theme }>
				<Form
					action="/test"
					method="patch"
					railsAttributes={ false }
					initialData={ { settings: { ihss_co_employer: true } } }
				>
					<Switch name="settings.ihss_co_employer" label="Co-employer" />
					<Submit>Save</Submit>
				</Form>
			</MantineProvider>,
		)

		const toggle = screen.getByRole("switch", { name: "Co-employer" })
		const saveButton = screen.getByRole("button", { name: "Save" })

		await user.click(saveButton)
		expect(patchSpy).toHaveBeenLastCalledWith("/test", { settings: { ihss_co_employer: true } }, expect.any(Object))

		await user.click(toggle)
		await user.click(saveButton)
		expect(patchSpy).toHaveBeenLastCalledWith("/test", { settings: { ihss_co_employer: false } }, expect.any(Object))

		await user.click(toggle)
		await user.click(saveButton)
		expect(patchSpy).toHaveBeenLastCalledWith("/test", { settings: { ihss_co_employer: true } }, expect.any(Object))
	})

	it("honors defaultChecked when the form has no value for the field", async () => {
		const user = userEvent.setup()
		const postSpy = vi.spyOn(router, "post").mockImplementation(() => {})

		render(
			<MantineProvider theme={ theme }>
				<Form action="/test" method="post" railsAttributes={ false }>
					<Switch name="employee.eligible_for_hire" label="Eligible" defaultChecked />
					<Submit>Save</Submit>
				</Form>
			</MantineProvider>,
		)

		const toggle = screen.getByRole("switch", { name: "Eligible" })
		expect(toggle).toBeChecked()

		await user.click(screen.getByRole("button", { name: "Save" }))
		expect(postSpy).toHaveBeenLastCalledWith("/test", { employee: { eligible_for_hire: true } }, expect.any(Object))

		await user.click(toggle)
		expect(toggle).not.toBeChecked()
	})

	it("stays controlled by an explicit checked prop", async () => {
		const user = userEvent.setup()
		const handleChange = vi.fn()

		render(
			<MantineProvider theme={ theme }>
				<Switch label="Repeats" checked={ false } onChange={ handleChange } />
			</MantineProvider>,
		)

		const toggle = screen.getByRole("switch", { name: "Repeats" })
		await user.click(toggle)
		expect(handleChange).toHaveBeenCalledTimes(1)
		expect(toggle).not.toBeChecked()
	})
})
