import { router } from "@inertiajs/react"
import { MantineProvider } from "@mantine/core"
import { cleanup, render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { Form, Submit } from "@/components/Form"
import { RecipientList } from "@/domains/Settings/Notifications/RecipientList"
import { theme } from "@/lib/theme"

function renderList(recipients: Record<string, unknown>[]) {
	render(
		<MantineProvider theme={ theme }>
			<Form
				action="/test"
				method="patch"
				railsAttributes={ false }
				initialData={ { rules: { alert: { recipients } } } }
			>
				<RecipientList
					name="rules.alert.recipients"
					allowedRelationships={ ["client_facilitator", "admins"] }
					jobTitleOptions={ [{ value: "title-director", label: "Director" }] }
					lockedBell={ false }
				/>
				<Submit>Save</Submit>
			</Form>
		</MantineProvider>,
	)
}

describe("RecipientList", () => {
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

	it("adds a job title recipient with bell only beside a facilitator on every channel", async () => {
		const user = userEvent.setup()
		const patchSpy = vi.spyOn(router, "patch").mockImplementation(() => {})
		renderList([{ relationship: "client_facilitator", channels: ["bell", "email", "sms"] }])

		await user.click(screen.getByRole("combobox", { name: "Add Recipient" }))
		await user.click(await screen.findByText("Director"))
		await user.click(screen.getByRole("button", { name: "Save" }))

		expect(patchSpy).toHaveBeenLastCalledWith("/test", {
			rules: {
				alert: {
					recipients: [
						{ relationship: "client_facilitator", channels: ["bell", "email", "sms"] },
						{ job_title_id: "title-director", channels: ["bell"] },
					],
				},
			},
		}, expect.any(Object))
	})

	it("offers only targets that are not already listed", async () => {
		const user = userEvent.setup()
		renderList([{ relationship: "client_facilitator", channels: ["bell"] }])

		await user.click(screen.getByRole("combobox", { name: "Add Recipient" }))
		const listbox = await screen.findByRole("listbox", { hidden: true })

		expect(within(listbox).queryByText("Client's Facilitator")).toBeNull()
		expect(within(listbox).getByText("Administrators")).toBeTruthy()
	})

	it("removes a recipient row from the submitted payload", async () => {
		const user = userEvent.setup()
		const patchSpy = vi.spyOn(router, "patch").mockImplementation(() => {})
		renderList([
			{ relationship: "client_facilitator", channels: ["bell", "email"] },
			{ job_title_id: "title-director", channels: ["bell"] },
		])

		await user.click(screen.getByRole("button", { name: "Remove Client's Facilitator" }))
		await user.click(screen.getByRole("button", { name: "Save" }))

		expect(patchSpy).toHaveBeenLastCalledWith("/test", {
			rules: { alert: { recipients: [{ job_title_id: "title-director", channels: ["bell"] }] } },
		}, expect.any(Object))
	})
})
