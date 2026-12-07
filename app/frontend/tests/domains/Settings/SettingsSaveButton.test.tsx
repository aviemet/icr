import { MantineProvider } from "@mantine/core"
import { cleanup, render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { Form } from "@/components/Form"
import { NumberInput } from "@/components/Inputs"
import { SettingsSaveButton } from "@/domains/Settings/SettingsSaveButton"
import { theme } from "@/lib/theme"

const translate = vi.hoisted(() => vi.fn((key: string) => {
	if(key === "views.settings.save") return "Update settings"
	if(key === "views.settings.saving") return "Saving..."
	return key
}))

vi.mock("react-i18next", () => ({
	useTranslation: () => ({ t: translate }),
}))

describe("SettingsSaveButton", () => {
	beforeEach(() => {
		cleanup()
		translate.mockClear()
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

	it("is disabled until form data changes and clears dirty state on successful save", async () => {
		const user = userEvent.setup()
		const submitWith = vi.fn().mockResolvedValue(undefined)

		render(
			<MantineProvider theme={ theme }>
				<Form
					submitWith={ submitWith }
					initialData={ { settings: { weekly: 40 } } }
				>
					<NumberInput name="settings.weekly" label="Weekly" />
					<SettingsSaveButton />
				</Form>
			</MantineProvider>,
		)

		const saveButton = screen.getByRole("button", { name: "Update settings" })
		expect(saveButton).toBeDisabled()

		const weeklyInput = screen.getByLabelText("Weekly")
		await user.clear(weeklyInput)
		await user.type(weeklyInput, "45")

		expect(saveButton).toBeEnabled()

		await user.click(saveButton)

		await waitFor(() => {
			expect(saveButton).toBeDisabled()
		})
	})

	it("shows saving state while processing", async () => {
		const user = userEvent.setup()
		let resolveSubmit: (() => void) | undefined
		const submitWith = vi.fn(() => new Promise<void>((resolve) => {
			resolveSubmit = resolve
		}))

		render(
			<MantineProvider theme={ theme }>
				<Form
					submitWith={ submitWith }
					initialData={ { settings: { weekly: 40 } } }
				>
					<NumberInput name="settings.weekly" label="Weekly" />
					<SettingsSaveButton />
				</Form>
			</MantineProvider>,
		)

		const weeklyInput = screen.getByLabelText("Weekly")
		await user.clear(weeklyInput)
		await user.type(weeklyInput, "45")
		await user.click(screen.getByRole("button", { name: "Update settings" }))

		expect(await screen.findByRole("button", { name: "Saving..." })).toBeDisabled()

		resolveSubmit?.()
		await waitFor(() => {
			expect(screen.getByRole("button", { name: "Update settings" })).toBeDisabled()
		})
	})
})
