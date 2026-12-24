import { MantineProvider } from "@mantine/core"
import { cleanup, render, screen } from "@testing-library/react"
import { beforeEach, describe, expect, it } from "vitest"

import { Label } from "@/components/Inputs/Label"
import { theme } from "@/lib/theme"

describe("Label", () => {
	beforeEach(() => {
		cleanup()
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
})
