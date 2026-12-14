import { MantineProvider } from "@mantine/core"
import { cleanup, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { useState } from "react"
import { beforeEach, describe, expect, it } from "vitest"

import { ShowEditPanel } from "@/features/RecordShow"
import { theme } from "@/lib/theme"

function ShowEditPanelHarness({ canUpdate }: { canUpdate: boolean }) {
	const [editing, setEditing] = useState(false)

	return (
		<ShowEditPanel
			title="Basic Info"
			canUpdate={ canUpdate }
			editing={ editing }
			onEdit={ () => setEditing(true) }
			onCancel={ () => setEditing(false) }
			view={ <div>Shown name</div> }
			edit={ <input aria-label="First name" /> }
		/>
	)
}

describe("ShowEditPanel", () => {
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

	it("reveals the edit fields from the panel edit control and restores the view on cancel", async () => {
		const user = userEvent.setup()

		render(
			<MantineProvider theme={ theme } defaultColorScheme="dark">
				<ShowEditPanelHarness canUpdate={ true } />
			</MantineProvider>,
		)

		expect(screen.getByText("Shown name")).toBeInTheDocument()
		expect(screen.queryByLabelText("First name")).not.toBeInTheDocument()

		await user.click(screen.getByRole("button", { name: "Edit Basic Info" }))
		expect(screen.getByLabelText("First name")).toBeInTheDocument()
		expect(screen.queryByText("Shown name")).not.toBeInTheDocument()

		await user.click(screen.getByRole("button", { name: "Cancel" }))
		expect(screen.getByText("Shown name")).toBeInTheDocument()
		expect(screen.queryByLabelText("First name")).not.toBeInTheDocument()
	})

	it("hides the edit control when the viewer cannot update", () => {
		render(
			<MantineProvider theme={ theme } defaultColorScheme="dark">
				<ShowEditPanelHarness canUpdate={ false } />
			</MantineProvider>,
		)

		expect(screen.getByText("Shown name")).toBeInTheDocument()
		expect(screen.queryByRole("button", { name: "Edit Basic Info" })).not.toBeInTheDocument()
		expect(screen.queryByLabelText("First name")).not.toBeInTheDocument()
	})
})
