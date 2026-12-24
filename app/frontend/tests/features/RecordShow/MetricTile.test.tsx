import { MantineProvider } from "@mantine/core"
import { cleanup, render, screen } from "@testing-library/react"
import { beforeEach, describe, expect, it } from "vitest"

import { MetricTile } from "@/features/RecordShow"
import { theme } from "@/lib/theme"

describe("MetricTile", () => {
	beforeEach(() => {
		cleanup()
	})

	it("sets an accent color for alert tone", () => {
		render(
			<MantineProvider theme={ theme }>
				<MetricTile title="Alerts" tone="alert">
					2 allergies
				</MetricTile>
			</MantineProvider>,
		)

		const panel = screen.getByText("2 allergies").closest("section")
		expect(panel).not.toBeNull()
		expect(panel?.style.getPropertyValue("--section-accent")).toBeTruthy()
	})
})
