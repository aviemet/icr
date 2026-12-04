import { DatePicker } from "@mantine/dates"
import { cleanup, render, screen } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { UiFrameworkProvider } from "@/layouts/Providers/UiFrameworkProvider"

const pageProps = vi.hoisted(() => ({
	settings: { first_day_of_week: 0, primary_color: "#228be6" },
	auth: { user: { user_preferences: {} } },
	flash: {},
}))

vi.mock("@/lib/hooks", async (importOriginal) => ({
	...await importOriginal<typeof import("@/lib/hooks")>(),
	usePageProps: () => pageProps,
}))

vi.mock("@/components", () => ({
	Flash: () => null,
}))

function firstWeekdayLabel() {
	const [firstHeader] = screen.getAllByRole("columnheader")

	return firstHeader.textContent
}

describe("UiFrameworkProvider first day of week", () => {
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

	afterEach(() => cleanup())

	it("starts Mantine date pickers on Sunday when the setting is 0", () => {
		pageProps.settings.first_day_of_week = 0
		render(<UiFrameworkProvider><DatePicker /></UiFrameworkProvider>)

		expect(firstWeekdayLabel()).toBe("Su")
	})

	it("starts Mantine date pickers on Monday when the setting is 1", () => {
		pageProps.settings.first_day_of_week = 1
		render(<UiFrameworkProvider><DatePicker /></UiFrameworkProvider>)

		expect(firstWeekdayLabel()).toBe("Mo")
	})
})
