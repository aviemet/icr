import { MantineProvider } from "@mantine/core"
import { cleanup, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, describe, expect, it, vi } from "vitest"

import { Form } from "@/components/Form"
import { ClientFacilitatorField } from "@/domains/OnCall/Log/ClientFacilitatorField"
import { theme } from "@/lib/theme"

vi.mock("react-i18next", () => ({
	useTranslation: () => ({
		t: (key: string, options?: { names?: string }) => {
			if(key === "views.on_call.log.form.clients") return "Clients (Optional)"
			if(key === "views.on_call.log.form.facilitator_label") {
				return `Facilitator: ${options?.names ?? ""}`
			}
			if(key === "views.on_call.log.form.facilitators_label") {
				return `Facilitators: ${options?.names ?? ""}`
			}
			if(key === "views.on_call.log.form.no_facilitator") {
				return `No facilitator assigned: ${options?.names ?? ""}`
			}
			return key
		},
	}),
	initReactI18next: { type: "3rdParty", init: () => {} },
}))

afterEach(() => {
	cleanup()
})

const clientOptions = [
	{ value: "client-1", label: "Alice Smith", facilitator_name: "Jane Facilitator" },
	{ value: "client-2", label: "Bob Jones", facilitator_name: "Jane Facilitator" },
	{ value: "client-3", label: "Cara Lee", facilitator_name: null },
]

describe("ClientFacilitatorField", () => {
	it("detects and displays facilitators as clients are selected", async () => {
		const user = userEvent.setup()

		render(
			<MantineProvider theme={ theme }>
				<Form
					action="/on_call/log"
					method="post"
					initialData={ { log_entry: { client_ids: [] as string[] } } }
				>
					<ClientFacilitatorField options={ clientOptions } />
				</Form>
			</MantineProvider>,
		)

		expect(screen.queryByText(/Jane Facilitator/)).not.toBeInTheDocument()

		const clientInput = screen.getByLabelText("Clients (Optional)")
		await user.click(clientInput)
		await user.click(await screen.findByText("Alice Smith"))

		expect(screen.getByText("Facilitator: Jane Facilitator")).toBeInTheDocument()

		await user.click(clientInput)
		await user.click(await screen.findByText("Cara Lee"))

		expect(screen.getByText("Facilitator: Jane Facilitator")).toBeInTheDocument()
		expect(screen.getByText("No facilitator assigned: Cara Lee")).toBeInTheDocument()
	})
})
