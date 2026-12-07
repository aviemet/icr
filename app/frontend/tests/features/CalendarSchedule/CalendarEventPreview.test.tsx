import { MantineProvider } from "@mantine/core"
import { cleanup, render, screen } from "@testing-library/react"
import { ContextMenuProvider } from "mantine-contextmenu"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { CalendarEventPreview } from "@/features/CalendarSchedule"
import { theme } from "@/lib/theme"

vi.mock("@/lib/hooks", async (importOriginal) => ({
	...(await importOriginal<typeof import("@/lib/hooks")>()),
	usePageProps: () => ({ settings: { calendar_layout_style: "split", first_day_of_week: 0 } }),
}))

vi.mock("@/components/Calendar/lib/localizers", async (importOriginal) => {
	const original = await importOriginal<typeof import("@/components/Calendar/lib/localizers")>()
	const localizer = original.dayJsLocalizer((await import("dayjs")).default)
	return { ...original, useDefaultLocalizer: () => localizer }
})

function renderPreview(event: Parameters<typeof CalendarEventPreview>[0]["event"]) {
	return render(
		<MantineProvider theme={ theme }>
			<ContextMenuProvider>
				<CalendarEventPreview event={ event } />
			</ContextMenuProvider>
		</MantineProvider>,
	)
}

const baseEvent = {
	id: "preview",
	title: "Preview Shift",
	start: new Date("2026-12-06T09:00:00"),
	end: new Date("2026-12-06T10:00:00"),
	color: "#2F6FED",
}

describe("CalendarEventPreview", () => {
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

	function previewWrapper() {
		return screen.getByText("Preview Shift").closest<HTMLElement>("[data-event-id]") as HTMLElement
	}

	it("draws the bars on the wrapper and the border on the inner event", () => {
		renderPreview({ ...baseEvent, barLeftColor: "#111111", barRightColor: "#222222", borderLeftColor: "#333333" })

		const wrapper = previewWrapper()
		expect(wrapper.style.getPropertyValue("--event-bar-left-color")).toBe("#111111")
		expect(wrapper.style.getPropertyValue("--event-bar-right-color")).toBe("#222222")
		expect((wrapper.firstElementChild as HTMLElement).style.getPropertyValue("--event-border-left-color")).toBe("#333333")
	})

	it("leaves unset adornments out", () => {
		renderPreview({ ...baseEvent, barRightColor: "#222222" })

		const wrapper = previewWrapper()
		expect(wrapper.style.getPropertyValue("--event-bar-left-color")).toBe("")
		expect(wrapper.style.getPropertyValue("--event-bar-right-color")).toBe("#222222")
		expect((wrapper.firstElementChild as HTMLElement).style.getPropertyValue("--event-border-left-color")).toBe("")
	})
})
