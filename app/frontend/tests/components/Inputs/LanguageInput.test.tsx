import { MantineProvider } from "@mantine/core"
import { cleanup, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { Form } from "@/components/Form"
import { LanguageInput } from "@/components/Inputs/LanguageInput"
import { theme } from "@/lib/theme"

describe("LanguageInput", () => {
	beforeEach(() => {
		cleanup()
		Element.prototype.scrollIntoView = vi.fn()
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

	it("offers supported languages and an other write-in", async () => {
		const user = userEvent.setup()

		render(
			<MantineProvider theme={ theme }>
				<Form action="/test" method="post" initialData={ { preferred_language: "" } }>
					<LanguageInput name="preferred_language" label="Preferred Language" />
				</Form>
			</MantineProvider>,
		)

		await user.click(screen.getByLabelText("Preferred Language"))
		expect(await screen.findByRole("option", { name: /English/i, hidden: true })).toBeInTheDocument()
		expect(screen.getByRole("option", { name: "Other", hidden: true })).toBeInTheDocument()

		await user.click(screen.getByRole("option", { name: "Other", hidden: true }))
		expect(screen.getByLabelText("Other Language")).toBeInTheDocument()
	})

	it("omits other when allowOther is false and keeps stored locale values", async () => {
		const user = userEvent.setup()

		render(
			<MantineProvider theme={ theme }>
				<Form
					action="/test"
					method="post"
					initialData={ { settings: { default_language: "en" } } }
				>
					<LanguageInput
						label="Default Language"
						name="settings.default_language"
						allowOther={ false }
					/>
				</Form>
			</MantineProvider>,
		)

		const languageInput = screen.getByLabelText("Default Language")
		expect(languageInput).toBeInTheDocument()

		await user.click(languageInput)
		const englishOption = await screen.findByRole("option", { name: /English/i, hidden: true })
		expect(englishOption).toHaveAttribute("aria-selected", "true")
		expect(screen.queryByRole("option", { name: "Other", hidden: true })).toBeNull()
	})
})
