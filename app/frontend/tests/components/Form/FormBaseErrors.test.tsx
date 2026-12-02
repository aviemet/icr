import { MantineProvider } from "@mantine/core"
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { Form, Submit } from "@/components/Form"
import { theme } from "@/lib/theme"

describe("Form base errors", () => {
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

	it("shows shift.base in the alert and leaves field errors off it", async () => {
		const overlap = "Jordan Lee is already scheduled with Casey Nguyen from 9:00 AM to 5:00 PM on Nov 16, 2026."
		const submitWith = vi.fn().mockRejectedValue({
			response: {
				data: {
					errors: {
						"shift.base": overlap,
						ends_at: "End time must be after start time",
					},
				},
			},
		})

		render(
			<MantineProvider theme={ theme } defaultColorScheme="dark">
				<Form action="/events" method="post" submitWith={ submitWith }>
					<Submit>Save</Submit>
				</Form>
			</MantineProvider>,
		)

		fireEvent.click(screen.getByRole("button", { name: "Save" }))

		const alert = await screen.findByRole("alert")
		expect(alert).toHaveTextContent(overlap)
		expect(alert).not.toHaveTextContent("End time must be after start time")
		await waitFor(() => {
			expect(submitWith).toHaveBeenCalled()
		})
	})
})
