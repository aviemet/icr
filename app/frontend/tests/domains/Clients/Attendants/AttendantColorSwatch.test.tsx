import { MantineProvider } from "@mantine/core"
import { cleanup, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { AttendantColorSwatch } from "@/domains/Clients/Attendants/AttendantColorSwatch"
import { theme } from "@/lib/theme"

vi.mock("react-i18next", () => ({
	useTranslation: () => ({
		t: (key: string) => key,
	}),
}))

vi.mock("@inertiajs/react", async () => {
	const actual = await vi.importActual<typeof import("@inertiajs/react")>("@inertiajs/react")
	return { ...actual, router: { patch: vi.fn() } }
})

function renderSwatch(editable: boolean) {
	render(
		<MantineProvider theme={ theme }>
			<AttendantColorSwatch
				clientSlug="test-client"
				assignmentId="assignment-1"
				name="Ada"
				color="#112233"
				editable={ editable }
			/>
		</MantineProvider>,
	)
}

describe("AttendantColorSwatch", () => {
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

	it("renders a read-only swatch when custom colors are not editable", () => {
		renderSwatch(false)

		expect(screen.queryByRole("button")).toBeNull()
	})

	it("opens a picker with a Save action that stays disabled until the color changes", async () => {
		const user = userEvent.setup()
		renderSwatch(true)

		await user.click(screen.getByRole("button", { name: "views.clients.show.care.color_for" }))

		expect(await screen.findByRole("button", { name: "views.clients.show.care.save_color" })).toBeDisabled()
	})
})
