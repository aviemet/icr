import { MantineProvider } from "@mantine/core"
import { ModalsProvider } from "@mantine/modals"
import { cleanup, render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { ContextMenuProvider } from "mantine-contextmenu"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { ServiceTypeForm } from "@/domains/Settings/Calendar/ServiceTypes/ServiceTypeForm"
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

const serviceType: Schema.ServiceTypesIndex = {
	id: "1",
	name: "Respite Care",
	slug: "respite-care",
	active: true,
	in_use: false,
	assignable: true,
	allows_shift_notes: false,
	system: false,
	position: 1,
	billable: true,
	counts_toward_coverage: true,
	payable: true,
	requires_notes: false,
	tracks_mileage: false,
	color: "#0B7A75",
	bar_right_color: "#7048E8",
}

function previewWrapper() {
	return screen.getByText("Respite Care", { selector: "span" }).closest<HTMLElement>("[data-event-id]") as HTMLElement
}

function previewInner() {
	return previewWrapper().firstElementChild as HTMLElement
}

describe("Service type form preview", () => {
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
		render(
			<MantineProvider theme={ theme }>
				<ModalsProvider>
					<ContextMenuProvider>
						<ServiceTypeForm serviceType={ serviceType } onCancel={ () => {} } />
					</ContextMenuProvider>
				</ModalsProvider>
			</MantineProvider>,
		)
	})

	afterEach(() => {
		cleanup()
	})

	it("mirrors the saved adornments in the month event preview", async () => {
		await waitFor(() => {
			expect(previewWrapper().style.getPropertyValue("--event-bar-right-color")).toBe("#7048E8")
		})
		expect(previewWrapper().style.getPropertyValue("--event-bar-left-color")).toBe("")
		expect(previewInner().style.getPropertyValue("--event-border-left-color")).toBe("")
	})

	it("updates the preview as the adornment switches change", async () => {
		const user = userEvent.setup()
		await waitFor(() => expect(previewWrapper()).not.toBeNull())

		await user.click(screen.getByRole("switch", { name: new RegExp(`service_types_bar_left_label`) }))
		await waitFor(() => {
			expect(previewWrapper().style.getPropertyValue("--event-bar-left-color")).not.toBe("")
		})

		await user.click(screen.getByRole("switch", { name: new RegExp(`service_types_border_left_label`) }))
		await waitFor(() => {
			expect(previewInner().style.getPropertyValue("--event-border-left-color")).not.toBe("")
		})

		await user.click(screen.getByRole("switch", { name: new RegExp(`service_types_bar_right_label`) }))
		await waitFor(() => {
			expect(previewWrapper().style.getPropertyValue("--event-bar-right-color")).toBe("")
		})
	})
})
