import { router } from "@inertiajs/react"
import { MantineProvider } from "@mantine/core"
import { cleanup, render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { Form, Submit } from "@/components/Form"
import {
	Checkbox,
	FullColorInput,
	CurrencyInput,
	DateInput,
	FileInput,
	MultiSelect,
	NumberInput,
	RadioGroup,
	SegmentedControl,
	Select,
	Switch,
	Textarea,
	TextInput,
	TimeInput,
} from "@/components/Inputs"
import { theme } from "@/lib/theme"

describe("Form payload contract", () => {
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

	it("submits false booleans for unchecked Switch and Checkbox while keeping untouched fields", async () => {
		const user = userEvent.setup()
		const patchSpy = vi.spyOn(router, "patch").mockImplementation(() => {})

		render(
			<MantineProvider theme={ theme }>
				<Form
					action="/settings/calendar/scheduling_alerts"
					method="patch"
					initialData={ {
						settings: {
							schedule_gap_alerts_enabled: true,
							schedule_gap_alert_minutes: 120,
							schedule_overtime_alerts_enabled: false,
							company_name: "ICR Agency",
						},
						agreement: {
							accepted: true,
						},
					} }
				>
					<Switch name="settings.schedule_gap_alerts_enabled" label="Gap alerts" />
					<Switch name="settings.schedule_overtime_alerts_enabled" label="Overtime alerts" />
					<NumberInput name="settings.schedule_gap_alert_minutes" label="Gap threshold" />
					<Checkbox name="agreement.accepted" label="Accept terms" />
					<Submit>Save</Submit>
				</Form>
			</MantineProvider>,
		)

		const gapSwitch = screen.getByRole("switch", { name: "Gap alerts" })
		const overtimeSwitch = screen.getByRole("switch", { name: "Overtime alerts" })
		const acceptCheckbox = screen.getByRole("checkbox", { name: "Accept terms" })

		expect(gapSwitch).toBeChecked()
		expect(overtimeSwitch).not.toBeChecked()
		expect(acceptCheckbox).toBeChecked()

		await user.click(gapSwitch)
		await user.click(acceptCheckbox)
		await user.click(screen.getByRole("button", { name: "Save" }))

		expect(patchSpy).toHaveBeenCalledTimes(1)
		const [submittedUrl, submittedPayload] = patchSpy.mock.calls[0]
		expect(submittedUrl).toBe("/settings/calendar/scheduling_alerts")
		expect(submittedPayload).toEqual({
			settings: {
				schedule_gap_alerts_enabled: false,
				schedule_gap_alert_minutes: 120,
				schedule_overtime_alerts_enabled: false,
				company_name: "ICR Agency",
			},
			agreement: {
				accepted: false,
			},
		})
	})

	it("serializes untouched and edited Money fields as numeric amounts", async () => {
		const user = userEvent.setup()
		const postSpy = vi.spyOn(router, "post").mockImplementation(() => {})

		render(
			<MantineProvider theme={ theme }>
				<Form
					action="/employees"
					method="post"
					railsAttributes={ false }
					initialData={ {
						employee: {
							hourly_rate: { amount: 24.5, cents: 2450, currency_iso: "USD" },
							stipend: { amount: 100, cents: 10000, currency_iso: "USD" },
						},
					} }
				>
					<CurrencyInput name="employee.hourly_rate" label="Hourly rate" />
					<CurrencyInput name="employee.stipend" label="Stipend" />
					<Submit>Save</Submit>
				</Form>
			</MantineProvider>,
		)

		const hourlyInput = screen.getByLabelText("Hourly rate")
		expect(hourlyInput).toHaveValue("24.5")

		await user.clear(hourlyInput)
		await user.type(hourlyInput, "28.75")
		await user.click(screen.getByRole("button", { name: "Save" }))

		expect(postSpy).toHaveBeenCalledTimes(1)
		expect(postSpy.mock.calls[0][1]).toEqual({
			employee: {
				hourly_rate: 28.75,
				stipend: 100,
			},
		})
	})

	it("submits an empty array when MultiSelect has no selected options", async () => {
		const user = userEvent.setup()
		const putSpy = vi.spyOn(router, "put").mockImplementation(() => {})

		render(
			<MantineProvider theme={ theme }>
				<Form
					action="/trainings/1"
					method="put"
					railsAttributes={ false }
					initialData={ {
						training: {
							client_ids: ["client-1"],
							optional_ids: [],
						},
					} }
				>
					<MultiSelect
						name="training.client_ids"
						label="Clients"
						options={ [
							{ value: "client-1", label: "Ada Client" },
							{ value: "client-2", label: "Grace Client" },
						] }
					/>
					<MultiSelect
						name="training.optional_ids"
						label="Optional"
						options={ [{ value: "opt-1", label: "Option One" }] }
					/>
					<Submit>Save</Submit>
				</Form>
			</MantineProvider>,
		)

		const clientsInput = screen.getByLabelText("Clients")
		await user.click(clientsInput)
		await user.keyboard("{Backspace}")
		await user.click(screen.getByRole("button", { name: "Save" }))

		expect(putSpy).toHaveBeenCalledTimes(1)
		expect(putSpy.mock.calls[0][1]).toEqual({
			training: {
				client_ids: [],
				optional_ids: [],
			},
		})
	})

	it("binds text, choice, date, time, color, and file inputs to the submitted payload", async () => {
		const user = userEvent.setup()
		const postSpy = vi.spyOn(router, "post").mockImplementation(() => {})
		const uploadedFile = new File(["pdf-bytes"], "handbook.pdf", { type: "application/pdf" })

		render(
			<MantineProvider theme={ theme }>
				<Form
					action="/records"
					method="post"
					railsAttributes={ false }
					initialData={ {
						record: {
							title: "Initial",
							notes: "Line one",
							category: "standard",
							priority: "low",
							mode: "day",
							starts_on: "2026-05-01",
							handoff_time: "08:30",
							color: "#336699",
							attachment: null,
						},
					} }
				>
					<TextInput name="record.title" label="Title" />
					<Textarea name="record.notes" label="Notes" />
					<Select
						name="record.category"
						label="Category"
						options={ [
							{ value: "standard", label: "Standard" },
							{ value: "clinical", label: "Clinical" },
						] }
					/>
					<RadioGroup
						name="record.priority"
						label="Priority"
						options={ [
							{ value: "low", label: "Low" },
							{ value: "high", label: "High" },
						] }
					/>
					<SegmentedControl
						name="record.mode"
						options={ [
							{ value: "day", label: "Day" },
							{ value: "week", label: "Week" },
						] }
					/>
					<DateInput name="record.starts_on" label="Starts on" />
					<TimeInput
						name="record.handoff_time"
						label="Handoff time"
						format="24h"
						hoursInputLabel="Handoff hours"
					/>
					<FullColorInput name="record.color" label="Color" />
					<FileInput name="record.attachment" label="Attachment" />
					<Submit>Save</Submit>
				</Form>
			</MantineProvider>,
		)

		const titleInput = screen.getByLabelText("Title")
		await user.clear(titleInput)
		await user.type(titleInput, "Updated Title")

		const notesInput = screen.getByLabelText("Notes")
		await user.clear(notesInput)
		await user.type(notesInput, "Updated notes")

		await user.click(screen.getByRole("radio", { name: "High" }))
		await user.click(screen.getByText("Week"))

		const hoursInput = screen.getByLabelText("Handoff hours")
		await user.type(hoursInput, "17")

		const fileButton = screen.getByLabelText("Attachment")
		const hiddenFileInput = fileButton.parentElement?.querySelector('input[type="file"]')
		if(!(hiddenFileInput instanceof HTMLInputElement)) {
			throw new Error("Expected file input element")
		}
		await user.upload(hiddenFileInput, uploadedFile)

		await user.click(screen.getByRole("button", { name: "Save" }))

		expect(postSpy).toHaveBeenCalledTimes(1)
		expect(postSpy.mock.calls[0][1]).toEqual({
			record: {
				title: "Updated Title",
				notes: "Updated notes",
				category: "standard",
				priority: "high",
				mode: "week",
				starts_on: "2026-05-01",
				handoff_time: "17:30",
				color: "#336699",
				attachment: uploadedFile,
			},
		})
	})

	it("submits a hex color pasted into the full color input", async () => {
		const user = userEvent.setup()
		const postSpy = vi.spyOn(router, "post").mockImplementation(() => {})

		render(
			<MantineProvider theme={ theme } env="test">
				<Form
					action="/records"
					method="post"
					railsAttributes={ false }
					initialData={ { record: { color: "#336699" } } }
				>
					<FullColorInput name="record.color" label="Color" restrictLightness={ false } />
					<Submit>Save</Submit>
				</Form>
			</MantineProvider>,
		)

		await user.click(screen.getByLabelText("Color"))
		const hexInput = await screen.findByRole("textbox", { name: "Hex color" })
		await user.tripleClick(hexInput)
		await user.paste("ff8800")
		await user.click(screen.getByRole("button", { name: "Save" }))

		expect(postSpy.mock.calls[0][1]).toEqual({ record: { color: "#ff8800" } })
	})

	it("applies railsAttributes renaming and transform before calling router or submitWith", async () => {
		const user = userEvent.setup()
		const submitWith = vi.fn().mockRejectedValueOnce({
			errors: {
				"client.first_name": "can't be blank",
			},
		}).mockResolvedValueOnce(undefined)

		render(
			<MantineProvider theme={ theme }>
				<Form
					submitWith={ submitWith }
					initialData={ {
						client: {
							first_name: "Ada",
							phones: [{ id: "phone-1", number: "555-0100" }],
						},
					} }
					transform={ (data) => ({
						...data,
						extra_flag: true,
					}) }
				>
					<TextInput name="client.first_name" label="First name" />
					<Submit>Save</Submit>
				</Form>
			</MantineProvider>,
		)

		await user.click(screen.getByRole("button", { name: "Save" }))

		await waitFor(() => {
			expect(submitWith).toHaveBeenCalledWith({
				client: {
					first_name: "Ada",
					phones_attributes: [{ id: "phone-1", number: "555-0100" }],
				},
				extra_flag: true,
			})
		})

		expect(await screen.findByText("can't be blank")).toBeInTheDocument()

		await user.click(screen.getByRole("button", { name: "Save" }))
		await waitFor(() => {
			expect(submitWith).toHaveBeenCalledTimes(2)
		})
	})
})
