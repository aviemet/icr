import { MantineProvider } from "@mantine/core"
import { cleanup, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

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

function submittedIds(container: HTMLElement) {
	return Array.from(container.querySelectorAll<HTMLInputElement>("input[name='on_call.employee_ids[]']")).map(input => input.value)
}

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

describe("RotationOrderInput", () => {
	it("submits employee ids in the order shown", () => {
		const { container } = render(
			<MantineProvider theme={ theme }>
				<RotationOrderInput members={ members } eligibleEmployees={ [] } />
			</MantineProvider>,
		)

		expect(submittedIds(container)).toEqual(["e1", "e2", "e3"])
	})

	it("removes an employee from the submitted order with the trash button", async () => {
		const user = userEvent.setup()
		const { container } = render(
			<MantineProvider theme={ theme }>
				<RotationOrderInput members={ members } eligibleEmployees={ [] } />
			</MantineProvider>,
		)

		await user.click(screen.getAllByRole("button", { name: "views.on_call.settings.rotation.remove" })[1])

		expect(submittedIds(container)).toEqual(["e1", "e3"])
	})
})
