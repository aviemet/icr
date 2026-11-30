import { MantineProvider } from "@mantine/core"
import { cleanup, render, screen } from "@testing-library/react"
import { beforeEach, describe, expect, it } from "vitest"

import { Label } from "@/components/Inputs/Label"
import { theme } from "@/lib/theme"

describe("Label", () => {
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

	it("shows a required mark when required", () => {
		render(
			<MantineProvider theme={ theme }>
				<Label required htmlFor="rate">Rate</Label>
			</MantineProvider>,
		)

		expect(screen.getByText("*")).toBeInTheDocument()
	})

	it("keeps optional labels without a required mark", () => {
		render(
			<MantineProvider theme={ theme }>
				<Label htmlFor="notes">Notes</Label>
			</MantineProvider>,
		)

		expect(screen.queryByText("*")).not.toBeInTheDocument()
	})

	it("shows hint text beside the primary label", () => {
		render(
			<MantineProvider theme={ theme }>
				<Label required htmlFor="rate" hint="Current $34.90 (hourly)">Rate</Label>
			</MantineProvider>,
		)

		expect(screen.getByText("Current $34.90 (hourly)")).toBeInTheDocument()
	})
})
