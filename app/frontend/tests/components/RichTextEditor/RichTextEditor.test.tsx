import { MantineProvider } from "@mantine/core"
import { cleanup, render, screen, waitFor } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it } from "vitest"

import { Form } from "@/components/Form"
import { RichText } from "@/components/Inputs"
import { theme } from "@/lib/theme"

function renderRichTextInForm(summary: string) {
	return render(
		<MantineProvider theme={ theme }>
			<Form
				action="/on_call/log/entry-1"
				method="patch"
				initialData={ {
					log_entry: {
						summary,
					},
				} }
			>
				<RichText name="log_entry.summary" label="Summary" />
			</Form>
		</MantineProvider>,
	)
}

describe("RichTextEditor", () => {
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

	it("shows Form initialData that lands after the editor mounts", async () => {
		renderRichTextInForm("<p>Client fell</p>")

		await waitFor(() => {
			expect(screen.getByText("Client fell")).toBeInTheDocument()
		})
	})
})
