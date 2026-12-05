import { MantineProvider } from "@mantine/core"
import { cleanup, render, screen } from "@testing-library/react"
import { beforeEach, describe, expect, it } from "vitest"

import {
	BoardActionTile,
	CountChip,
	MetricLine,
	MetricValue,
} from "@/features/RecordShow"
import { theme } from "@/lib/theme"

describe("RecordShow board primitives", () => {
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

	it("wires metric and action href contracts", () => {
		render(
			<MantineProvider theme={ theme } defaultColorScheme="dark">
				<MetricValue label="Active clients" href="/clients">12</MetricValue>
				<MetricLine label="Pending" value={ <CountChip value={ 3 } alert /> } href="/payroll" />
				<BoardActionTile href="/clients" title="View clients" hint="Open list" />
			</MantineProvider>,
		)

		expect(screen.getByRole("link", { name: /12 Active clients/i })).toHaveAttribute("href", "/clients")
		expect(screen.getByRole("link", { name: /Pending 3/i })).toHaveAttribute("href", "/payroll")
		const actionLink = screen.getByRole("link", { name: /View clients/i })
		expect(actionLink).toHaveAttribute("href", "/clients")
	})
})
