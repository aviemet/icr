import { router } from "@inertiajs/react"
import { MantineProvider } from "@mantine/core"
import { cleanup, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { Form, Submit } from "@/components/Form"
import { RotationOrderInput } from "@/domains/Settings/OnCall/RotationOrderInput"
import { type OnCallSettingsPanel } from "@/domains/Settings/OnCall/settingsPanel"
import { theme } from "@/lib/theme"

vi.mock("react-i18next", () => ({
	useTranslation: () => ({ t: (key: string) => key }),
	initReactI18next: { type: "3rdParty", init: () => {} },
}))

const members: OnCallSettingsPanel["members"] = [
	{ id: "m1", employee_id: "e1", employee_name: "Alpha Person", employee_color: "#73a0f4", position: 0 },
	{ id: "m2", employee_id: "e2", employee_name: "Bravo Person", employee_color: "#f7ab33", position: 1 },
	{ id: "m3", employee_id: "e3", employee_name: "Charlie Person", employee_color: "#4caf50", position: 2 },
]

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
	vi.restoreAllMocks()
})

describe("RotationOrderInput", () => {
	it("submits employee ids in the order shown", async () => {
		const user = userEvent.setup()
		const patchSpy = vi.spyOn(router, "patch").mockImplementation(() => {})

		render(
			<MantineProvider theme={ theme }>
				<Form
					action="/settings/on_call"
					method="patch"
					railsAttributes={ false }
					initialData={ {
						on_call: {
							employee_ids: members.map(member => member.employee_id),
						},
					} }
				>
					<RotationOrderInput members={ members } eligibleEmployees={ [] } />
					<Submit>Save</Submit>
				</Form>
			</MantineProvider>,
		)

		await user.click(screen.getByRole("button", { name: "Save" }))

		expect(patchSpy).toHaveBeenCalledWith(
			"/settings/on_call",
			{ on_call: { employee_ids: ["e1", "e2", "e3"] } },
			expect.any(Object),
		)
	})

	it("removes an employee from the submitted order with the trash button", async () => {
		const user = userEvent.setup()
		const patchSpy = vi.spyOn(router, "patch").mockImplementation(() => {})

		render(
			<MantineProvider theme={ theme }>
				<Form
					action="/settings/on_call"
					method="patch"
					railsAttributes={ false }
					initialData={ {
						on_call: {
							employee_ids: members.map(member => member.employee_id),
						},
					} }
				>
					<RotationOrderInput members={ members } eligibleEmployees={ [] } />
					<Submit>Save</Submit>
				</Form>
			</MantineProvider>,
		)

		await user.click(screen.getAllByRole("button", { name: "views.on_call.settings.rotation.remove" })[1])
		await user.click(screen.getByRole("button", { name: "Save" }))

		expect(patchSpy).toHaveBeenCalledWith(
			"/settings/on_call",
			{ on_call: { employee_ids: ["e1", "e3"] } },
			expect.any(Object),
		)
	})
})
