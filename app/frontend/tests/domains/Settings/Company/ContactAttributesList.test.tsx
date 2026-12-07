import { router } from "@inertiajs/react"
import { MantineProvider } from "@mantine/core"
import { cleanup, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { Form, Submit } from "@/components/Form"
import { TextInput } from "@/components/Inputs"
import { ContactAttributesList } from "@/domains/Settings/Company/ContactAttributesList/ContactAttributesList"
import { theme } from "@/lib/theme"

describe("ContactAttributesList", () => {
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

	it("keeps the remaining persisted id aligned after removing an earlier row", async () => {
		const user = userEvent.setup()
		const putSpy = vi.spyOn(router, "put").mockImplementation(() => {})

		const initialPhones = [
			{ id: "phone-1", name: "Primary" },
			{ id: "phone-2", name: "Backup" },
		]

		render(
			<MantineProvider theme={ theme }>
				<Form
					action="/settings/company"
					method="put"
					initialData={ {
						company: {
							phones: initialPhones,
						},
					} }
				>
					<ContactAttributesList
						basePath="company.phones"
						title="Phones"
						addLabel="Add Phone"
						emptyLabel="None"
						initialItems={ initialPhones }
						emptyData={ { name: "" } }
						draftFields={ () => <div>Draft</div> }
					>
						{ (index, namePrefix) => (
							<TextInput name={ `${namePrefix}.name` } label={ `Phone ${index + 1}` } />
						) }
					</ContactAttributesList>
					<Submit>Save</Submit>
				</Form>
			</MantineProvider>,
		)

		await user.click(screen.getByRole("button", { name: "Remove Phones item 1" }))
		await user.click(screen.getByRole("button", { name: "Save" }))

		expect(putSpy).toHaveBeenCalledTimes(1)
		expect(putSpy.mock.calls[0][1]).toEqual({
			company: {
				phones_attributes: [
					{ id: "phone-1", _destroy: true },
					{ id: "phone-2", name: "Backup" },
				],
			},
		})
	})
})
