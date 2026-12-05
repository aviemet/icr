import { MantineProvider } from "@mantine/core"
import { cleanup, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { Form } from "@/components/Form"
import { CallerFields } from "@/domains/OnCall/Log/CallerFields"
import { theme } from "@/lib/theme"

vi.mock("react-i18next", () => ({
	useTranslation: () => ({
		t: (key: string) => {
			if(key === "views.on_call.log.form.caller_is_employee") return "Caller Is An Employee"
			if(key === "views.on_call.log.form.caller_name") return "Caller Name"
			return key
		},
	}),
	initReactI18next: { type: "3rdParty", init: () => {} },
}))

const groups = [
	{
		group: "Attendant",
		items: [
			{ value: "emp-1", label: "Pat Alpha" },
			{ value: "emp-2", label: "Sam Bravo" },
		],
	},
	{
		group: "Facilitator",
		items: [{ value: "emp-3", label: "Casey Facilitator" }],
	},
]

function renderCallerFields({
	callerEmployeeId = "",
	defaultCallerIsEmployee = true,
}: {
	callerEmployeeId?: string
	defaultCallerIsEmployee?: boolean
} = {}) {
	render(
		<MantineProvider theme={ theme }>
			<Form
				action="/test"
				method="post"
				initialData={ {
					log_entry: {
						caller_name: "",
						caller_employee_id: callerEmployeeId,
					},
				} }
			>
				<CallerFields
					groups={ groups }
					defaultCallerIsEmployee={ defaultCallerIsEmployee }
				/>
			</Form>
		</MantineProvider>,
	)
}

describe("CallerFields", () => {
	beforeEach(() => {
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
		cleanup()
	})

	it("defaults to the employee dropdown and switches to a text caller name", async () => {
		const user = userEvent.setup()
		renderCallerFields()

		expect(screen.getByRole("combobox", { name: "Caller Name" })).toBeInTheDocument()
		expect(screen.getByRole("switch", { name: "Caller Is An Employee" })).toBeChecked()

		await user.click(screen.getByRole("switch", { name: "Caller Is An Employee" }))

		expect(screen.queryByRole("combobox", { name: "Caller Name" })).not.toBeInTheDocument()
		expect(screen.getByRole("textbox", { name: "Caller Name" })).toBeInTheDocument()
	})

	it("keeps free-text caller mode when the entry has no employee caller", () => {
		renderCallerFields({ defaultCallerIsEmployee: false })

		expect(screen.getByRole("textbox", { name: "Caller Name" })).toBeInTheDocument()
		expect(screen.getByRole("switch", { name: "Caller Is An Employee" })).not.toBeChecked()
	})
})
