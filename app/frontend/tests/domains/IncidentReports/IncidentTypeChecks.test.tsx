import { MantineProvider } from "@mantine/core"
import { cleanup, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { Form, Submit } from "@/components/Form"
import { IncidentTypeChecks } from "@/domains/IncidentReports/IncidentTypeChecks"
import { theme } from "@/lib/theme"

describe("IncidentTypeChecks", () => {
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

	it("submits the catalog option value that was checked", async () => {
		const user = userEvent.setup()
		const submitWith = vi.fn().mockResolvedValue(undefined)

		render(
			<MantineProvider theme={ theme }>
				<Form
					action="/incident_reports"
					initialData={ { incident_report: { incident_types: [] } } }
					submitWith={ submitWith }
				>
					<IncidentTypeChecks
						groups={ [
							{
								key: "injury",
								label: "Serious Injury/Accident",
								options: [
									{ value: "injury_fracture", label: "Fractures" },
								],
							},
						] }
					/>
					<Submit>Save</Submit>
				</Form>
			</MantineProvider>,
		)

		await user.click(screen.getByRole("checkbox", { name: "Fractures" }))
		await user.click(screen.getByRole("button", { name: "Save" }))

		expect(submitWith).toHaveBeenCalled()
		const payload = submitWith.mock.calls[0]?.[0] as { incident_report: { incident_types: string[] } }
		expect(payload.incident_report.incident_types).toEqual(["injury_fracture"])
	})
})
