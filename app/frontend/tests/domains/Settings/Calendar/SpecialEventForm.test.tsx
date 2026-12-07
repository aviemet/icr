import { MantineProvider } from "@mantine/core"
import { ModalsProvider } from "@mantine/modals"
import { cleanup, render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { ContextMenuProvider } from "mantine-contextmenu"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { SpecialEventForm } from "@/domains/Settings/Calendar/ServiceTypes/SpecialEventForm"
import { type SpecialEventPrefix } from "@/features/CalendarSchedule"
import { theme } from "@/lib/theme"

vi.mock("react-i18next", () => ({
	useTranslation: () => ({ t: (key: string) => key }),
}))

vi.mock("@/lib/hooks", async (importOriginal) => ({
	...(await importOriginal<typeof import("@/lib/hooks")>()),
	usePageProps: () => ({ settings: { calendar_layout_style: "split", first_day_of_week: 0 } }),
}))

vi.mock("@/components/Calendar/lib/localizers", async (importOriginal) => {
	const original = await importOriginal<typeof import("@/components/Calendar/lib/localizers")>()
	const localizer = original.dayJsLocalizer((await import("dayjs")).default)
	return { ...original, useDefaultLocalizer: () => localizer }
})

const settings = {
	open_shift_border_left_color: "#111111",
	open_shift_bar_left_color: "",
	open_shift_bar_right_color: "#222222",
	non_shift_event_border_left_color: "",
	non_shift_event_bar_left_color: "#333333",
	non_shift_event_bar_right_color: "",
} as Schema.Setting

function renderForm(prefix: SpecialEventPrefix, title: string) {
	render(
		<MantineProvider theme={ theme }>
			<ModalsProvider>
				<ContextMenuProvider>
					<SpecialEventForm prefix={ prefix } settings={ settings } title={ title } color="#ff0000" onCancel={ () => {} } />
				</ContextMenuProvider>
			</ModalsProvider>
		</MantineProvider>,
	)
}

function previewWrapper(title: string) {
	return screen.getByText(title, { selector: "span" }).closest<HTMLElement>("[data-event-id]") as HTMLElement
}

describe("SpecialEventForm", () => {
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

	it("shows the adornments saved for open shifts", async () => {
		renderForm("open_shift", "Open shift")

		await waitFor(() => {
			expect(previewWrapper("Open shift").style.getPropertyValue("--event-bar-right-color")).toBe("#222222")
		})
		const wrapper = previewWrapper("Open shift")
		expect(wrapper.style.getPropertyValue("--event-bar-left-color")).toBe("")
		expect((wrapper.firstElementChild as HTMLElement).style.getPropertyValue("--event-border-left-color")).toBe("#111111")
	})

	it("shows the adornments saved for non-shift events", async () => {
		renderForm("non_shift_event", "Non-shift event")

		await waitFor(() => {
			expect(previewWrapper("Non-shift event").style.getPropertyValue("--event-bar-left-color")).toBe("#333333")
		})
		expect(previewWrapper("Non-shift event").style.getPropertyValue("--event-bar-right-color")).toBe("")
	})

	it("updates the preview when an adornment is switched on", async () => {
		const user = userEvent.setup()
		renderForm("non_shift_event", "Non-shift event")
		await waitFor(() => expect(previewWrapper("Non-shift event")).not.toBeNull())

		await user.click(screen.getByRole("switch", { name: /service_types_bar_right_label/ }))

		await waitFor(() => {
			expect(previewWrapper("Non-shift event").style.getPropertyValue("--event-bar-right-color")).not.toBe("")
		})
	})
})
