import { MantineProvider } from "@mantine/core"
import { cleanup, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { FullColorInput } from "@/components/Inputs"
import { hexToHsl } from "@/lib/brandColor"
import { theme } from "@/lib/theme"

function renderInput(props: Partial<React.ComponentProps<typeof FullColorInput>> = {}) {
	const onChange = vi.fn()
	render(
		<MantineProvider theme={ theme } env="test">
			<FullColorInput label="Color" value="#336699" onChange={ onChange } restrictLightness={ false } { ...props } />
		</MantineProvider>,
	)
	return onChange
}

async function openHexField(user: ReturnType<typeof userEvent.setup>) {
	await user.click(screen.getByLabelText("Color"))
	const hexInput = await screen.findByRole("textbox", { name: "Hex color" })
	await user.tripleClick(hexInput)
	return hexInput
}

describe("FullColorInput", () => {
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

	it("commits a pasted hex value with or without the hash", async () => {
		const user = userEvent.setup()
		const onChange = renderInput()
		await openHexField(user)

		await user.paste("ff8800")
		expect(onChange).toHaveBeenLastCalledWith("#ff8800")
	})

	it("commits nothing for an invalid paste", async () => {
		const user = userEvent.setup()
		const onChange = renderInput()
		await openHexField(user)

		await user.paste("not-a-color")
		expect(onChange).not.toHaveBeenCalled()
	})

	it("shows a legacy rgb value as hex in the field", async () => {
		const user = userEvent.setup()
		renderInput({ value: "rgb(51, 102, 153)" })

		await user.click(screen.getByLabelText("Color"))

		expect(await screen.findByRole("textbox", { name: "Hex color" })).toHaveValue("#336699")
	})

	it("clamps a pasted color into the brand lightness band when restricted", async () => {
		const user = userEvent.setup()
		const onChange = renderInput({ restrictLightness: true })
		await openHexField(user)

		await user.paste("ffffff")

		const committed = onChange.mock.calls.at(-1)?.[0]
		expect(hexToHsl(committed)!.l).toBeLessThan(0.6)
	})
})
