import { MantineProvider } from "@mantine/core"
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { Form, Submit } from "@/components/Form"
import { Modal } from "@/components/Modal"
import { theme } from "@/lib/theme"

describe("Form closes parent Modal on success", () => {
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

	it("closes after a successful submitWith", async () => {
		const submitWith = vi.fn().mockResolvedValue({ id: "1" })

		render(
			<MantineProvider theme={ theme } defaultColorScheme="dark">
				<Modal title="Add item" trigger={ <button type="button">Open</button> }>
					<Form action="/items" method="post" submitWith={ submitWith }>
						<Submit>Save</Submit>
					</Form>
				</Modal>
			</MantineProvider>,
		)

		fireEvent.click(screen.getByRole("button", { name: "Open" }))
		expect(await screen.findByRole("dialog")).toBeInTheDocument()

		fireEvent.click(screen.getByRole("button", { name: "Save" }))
		await waitFor(() => {
			expect(submitWith).toHaveBeenCalled()
			expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
		})
	})

	it("keeps the modal open when submitWith rejects", async () => {
		const submitWith = vi.fn().mockRejectedValue(new Error("nope"))

		render(
			<MantineProvider theme={ theme } defaultColorScheme="dark">
				<Modal title="Add item" trigger={ <button type="button">Open</button> }>
					<Form action="/items" method="post" submitWith={ submitWith }>
						<Submit>Save</Submit>
					</Form>
				</Modal>
			</MantineProvider>,
		)

		fireEvent.click(screen.getByRole("button", { name: "Open" }))
		expect(await screen.findByRole("dialog")).toBeInTheDocument()

		fireEvent.click(screen.getByRole("button", { name: "Save" }))
		await waitFor(() => {
			expect(submitWith).toHaveBeenCalled()
		})
		expect(screen.getByRole("dialog")).toBeInTheDocument()
	})
})
